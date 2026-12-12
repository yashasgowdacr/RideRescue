import Vehicle from "../models/Vehicle.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, message: "Vehicle added.", vehicle });
});

export const getVehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: vehicles.length, vehicles });
});

export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) {
    res.status(404);
    throw new Error("Vehicle not found.");
  }
  res.json({ success: true, vehicle });
});

export const updateVehicle = asyncHandler(async (req, res) => {
  const allowed = ["vehicleType", "brand", "model", "registrationNumber", "fuelType", "year"];
  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!vehicle) {
    res.status(404);
    throw new Error("Vehicle not found.");
  }

  res.json({ success: true, message: "Vehicle updated.", vehicle });
});

export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) {
    res.status(404);
    throw new Error("Vehicle not found.");
  }
  res.json({ success: true, message: "Vehicle deleted." });
});
