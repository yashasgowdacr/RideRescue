import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toGeoJSON } from "../utils/geo.js";
import { recordAudit } from "../utils/audit.js";

export const getMechanicProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, mechanic: req.user });
});

export const updateMechanicProfile = asyncHandler(async (req, res) => {
  if (Array.isArray(req.body.specializations)) {
    req.user.specializations = req.body.specializations;
  }
  if (Array.isArray(req.body.serviceCategories)) {
    req.user.serviceCategories = req.body.serviceCategories;
  }
  if (req.body.yearsExperience !== undefined) {
    req.user.yearsExperience = req.body.yearsExperience;
  }
  if (req.body.location?.latitude != null && req.body.location?.longitude != null) {
    req.user.location = toGeoJSON(req.body.location);
  }

  await req.user.save();
  await recordAudit({ req, actor: req.user._id, action: "MECHANIC_PROFILE_UPDATED", resource: "User", resourceId: req.user._id });
  res.json({ success: true, message: "Mechanic profile updated.", mechanic: req.user });
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const { isAvailable, latitude, longitude } = req.body;
  req.user.isAvailable = isAvailable;
  if (latitude != null && longitude != null) {
    req.user.location = toGeoJSON({ latitude, longitude });
  }
  await req.user.save();
  await recordAudit({ req, actor: req.user._id, action: "MECHANIC_AVAILABILITY_UPDATED", resource: "User", resourceId: req.user._id, metadata: { isAvailable } });
  res.json({
    success: true,
    message: `Availability set to ${isAvailable ? "available" : "unavailable"}.`,
    isAvailable: req.user.isAvailable
  });
});

export const getNearbyMechanics = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.query;
  const maxDistance = Math.min(Number(req.query.maxDistance) || 10000, 50000);

  const mechanics = await User.find({
    role: "mechanic",
    isAvailable: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [Number(longitude), Number(latitude)]
        },
        $maxDistance: maxDistance
      }
    }
  }).select("name phone specializations serviceCategories location averageRating totalRatings");

  res.json({ success: true, count: mechanics.length, mechanics });
});
