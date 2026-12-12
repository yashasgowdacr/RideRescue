import { Router } from "express";
import { body, query } from "express-validator";
import {
  getMechanicProfile, updateMechanicProfile, updateAvailability, getNearbyMechanics
} from "../controllers/mechanicController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/nearby", protect, [
  query("latitude").isFloat({ min: -90, max: 90 }),
  query("longitude").isFloat({ min: -180, max: 180 }),
  query("maxDistance").optional().isInt({ min: 1, max: 50000 })
], validate, getNearbyMechanics);

router.use(protect, authorizeRoles("mechanic"));
router.get("/profile", getMechanicProfile);
router.put("/profile", [
  body("specializations").optional().isArray(),
  body("serviceCategories").optional().isArray(),
  body("yearsExperience").optional().isInt({ min: 0, max: 80 }),
  body("location.latitude").optional().isFloat({ min: -90, max: 90 }),
  body("location.longitude").optional().isFloat({ min: -180, max: 180 })
], validate, updateMechanicProfile);
router.patch("/availability", [
  body("isAvailable").isBoolean(),
  body("latitude").optional().isFloat({ min: -90, max: 90 }),
  body("longitude").optional().isFloat({ min: -180, max: 180 })
], validate, updateAvailability);

export default router;
