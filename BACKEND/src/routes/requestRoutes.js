import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  createRequest, getMyRequests, getAvailableRequests, getRequestById,
  acceptRequest, updateRequestStatus, cancelRequest, rateRequest, findMechanics
} from "../controllers/requestController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(protect);

router.post("/", authorizeRoles("customer"), [
  body("vehicleId").isMongoId(),
  body("issueType").isIn(["flat_tire", "battery", "engine", "fuel", "accident", "electrical", "other"]),
  body("description").optional().isLength({ max: 1000 }),
  body("latitude").isFloat({ min: -90, max: 90 }),
  body("longitude").isFloat({ min: -180, max: 180 }),
  body("address").optional().isLength({ max: 300 })
], validate, createRequest);

router.get("/my", getMyRequests);
router.get("/available", authorizeRoles("mechanic"), getAvailableRequests);
router.get("/nearby-mechanics", [
  query("latitude").isFloat({ min: -90, max: 90 }),
  query("longitude").isFloat({ min: -180, max: 180 }),
  query("maxDistance").optional().isInt({ min: 1, max: 50000 })
], validate, findMechanics);

router.get("/:id", param("id").isMongoId(), validate, getRequestById);
router.patch("/:id/accept", authorizeRoles("mechanic"), param("id").isMongoId(), validate, acceptRequest);
router.patch("/:id/status", authorizeRoles("mechanic"), [
  param("id").isMongoId(),
  body("status").isIn(["on_the_way", "in_progress", "completed"])
], validate, updateRequestStatus);
router.patch("/:id/cancel", authorizeRoles("customer"), param("id").isMongoId(), validate, cancelRequest);
router.patch("/:id/rating", authorizeRoles("customer"), [
  param("id").isMongoId(),
  body("rating").isInt({ min: 1, max: 5 }),
  body("review").optional().isLength({ max: 500 })
], validate, rateRequest);

export default router;
