import AssistanceRequest from "../models/AssistanceRequest.js";
import Vehicle from "../models/Vehicle.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { findNearbyMechanics } from "../services/mechanicMatchingService.js";
import { recordAudit } from "../utils/audit.js";

export const createRequest = asyncHandler(async (req, res) => {
  const { vehicleId, issueType, description, latitude, longitude, address } = req.body;

  const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
  if (!vehicle) {
    res.status(404);
    throw new Error("Vehicle not found in your account.");
  }

  const request = await AssistanceRequest.create({
    customer: req.user._id,
    vehicle: vehicle._id,
    issueType,
    description,
    address,
    location: {
      type: "Point",
      coordinates: [Number(longitude), Number(latitude)]
    }
  });

  const nearbyMechanics = await findNearbyMechanics({
    longitude,
    latitude,
    issueType,
    maxDistance: 10000
  });
  await recordAudit({ req, actor: req.user._id, action: "REQUEST_CREATED", resource: "AssistanceRequest", resourceId: request._id });

  res.status(201).json({
    success: true,
    message: "Assistance request created.",
    request,
    nearbyMechanics
  });
});

export const getMyRequests = asyncHandler(async (req, res) => {
  const filter = req.user.role === "mechanic"
    ? { mechanic: req.user._id }
    : { customer: req.user._id };

  const requests = await AssistanceRequest.find(filter)
    .populate("customer", "name phone")
    .populate("vehicle", "vehicleType brand model registrationNumber")
    .populate("mechanic", "name phone averageRating")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: requests.length, requests });
});

export const getAvailableRequests = asyncHandler(async (req, res) => {
  const requests = await AssistanceRequest.find({ status: "pending", mechanic: null })
    .populate("customer", "name phone")
    .populate("vehicle", "vehicleType brand model registrationNumber")
    .sort({ createdAt: 1 });

  res.json({ success: true, count: requests.length, requests });
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await AssistanceRequest.findById(req.params.id)
    .populate("customer", "name phone")
    .populate("vehicle")
    .populate("mechanic", "name phone averageRating");

  if (!request) {
    res.status(404);
    throw new Error("Assistance request not found.");
  }

  await recordAudit({ req, actor: req.user._id, action: "REQUEST_ACCEPTED", resource: "AssistanceRequest", resourceId: request._id });

  const isCustomer = request.customer._id.equals(req.user._id);
  const isAssignedMechanic = request.mechanic && request.mechanic._id.equals(req.user._id);
  const isAdmin = req.user.role === "admin";

  if (!isCustomer && !isAssignedMechanic && !isAdmin) {
    res.status(403);
    throw new Error("You cannot view this assistance request.");
  }

  res.json({ success: true, request });
});

export const acceptRequest = asyncHandler(async (req, res) => {
  if (!req.user.isAvailable) {
    res.status(400);
    throw new Error("Set your mechanic availability to available before accepting requests.");
  }

  const request = await AssistanceRequest.findOneAndUpdate(
    { _id: req.params.id, status: "pending", mechanic: null },
    { $set: { mechanic: req.user._id, status: "accepted", acceptedAt: new Date() } },
    { new: true, runValidators: true }
  ).populate("customer", "name phone").populate("vehicle", "brand model registrationNumber");

  if (!request) {
    res.status(409);
    throw new Error("This request is no longer available.");
  }

  res.json({ success: true, message: "Request accepted.", request });
});

const allowedTransitions = {
  accepted: ["on_the_way"],
  on_the_way: ["in_progress"],
  in_progress: ["completed"]
};

export const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const request = await AssistanceRequest.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Assistance request not found.");
  }

  if (!request.mechanic || !request.mechanic.equals(req.user._id)) {
    res.status(403);
    throw new Error("Only the assigned mechanic can update this request.");
  }

  if (!allowedTransitions[request.status]?.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status transition from ${request.status} to ${status}.`);
  }

  request.status = status;
  if (status === "completed") request.completedAt = new Date();
  await request.save();
  await recordAudit({ req, actor: req.user._id, action: "REQUEST_STATUS_UPDATED", resource: "AssistanceRequest", resourceId: request._id, metadata: { status } });

  res.json({ success: true, message: "Request status updated.", request });
});

export const cancelRequest = asyncHandler(async (req, res) => {
  const request = await AssistanceRequest.findOne({
    _id: req.params.id,
    customer: req.user._id
  });

  if (!request) {
    res.status(404);
    throw new Error("Assistance request not found.");
  }

  if (!["pending", "accepted"].includes(request.status)) {
    res.status(400);
    throw new Error("This request can no longer be cancelled.");
  }

  request.status = "cancelled";
  await request.save();
  await recordAudit({ req, actor: req.user._id, action: "REQUEST_CANCELLED", resource: "AssistanceRequest", resourceId: request._id });
  res.json({ success: true, message: "Request cancelled.", request });
});

export const rateRequest = asyncHandler(async (req, res) => {
  const { rating, review = "" } = req.body;
  const request = await AssistanceRequest.findOne({
    _id: req.params.id,
    customer: req.user._id,
    status: "completed"
  });

  if (!request) {
    res.status(404);
    throw new Error("Completed assistance request not found.");
  }
  if (!request.mechanic) {
    res.status(400);
    throw new Error("This request has no assigned mechanic.");
  }

  const mechanic = await User.findById(request.mechanic);
  if (!mechanic) {
    res.status(404);
    throw new Error("Mechanic not found.");
  }

  const previousRating = request.rating;
  request.rating = rating;
  request.review = review;
  await request.save();

  const total = mechanic.totalRatings || 0;
  const currentAverage = mechanic.averageRating || 0;
  const nextTotal = previousRating ? total : total + 1;
  const nextAverage = previousRating
    ? ((currentAverage * total) - previousRating + rating) / total
    : ((currentAverage * total) + rating) / nextTotal;
  mechanic.totalRatings = nextTotal;
  mechanic.averageRating = Number(nextAverage.toFixed(2));
  await mechanic.save();
  await recordAudit({ req, actor: req.user._id, action: "REQUEST_RATED", resource: "AssistanceRequest", resourceId: request._id, metadata: { rating } });

  res.json({ success: true, message: "Rating saved.", rating: request.rating, review: request.review });
});

export const findMechanics = asyncHandler(async (req, res) => {
  const { latitude, longitude, issueType } = req.query;
  const maxDistance = Math.min(Number(req.query.maxDistance) || 10000, 50000);

  const mechanics = await findNearbyMechanics({
    latitude,
    longitude,
    issueType,
    maxDistance
  });

  res.json({ success: true, count: mechanics.length, mechanics });
});
