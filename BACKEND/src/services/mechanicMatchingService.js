import User from "../models/User.js";

export async function findNearbyMechanics({ longitude, latitude, maxDistance = 10000, issueType }) {
  const filter = {
    role: "mechanic",
    isAvailable: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [Number(longitude), Number(latitude)]
        },
        $maxDistance: Number(maxDistance)
      }
    }
  };

  if (issueType && issueType !== "other") {
    filter.$or = [
      { serviceCategories: issueType },
      { serviceCategories: "general" }
    ];
  }

  return User.find(filter)
    .select("name phone specializations serviceCategories location averageRating totalRatings isAvailable")
    .limit(20);
}
