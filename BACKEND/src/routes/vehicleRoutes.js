import { Router } from "express";
import { body, param } from "express-validator";
import {
  createVehicle, getVehicles, getVehicle, updateVehicle, deleteVehicle
} from "../controllers/vehicleController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.use(protect, authorizeRoles("customer", "admin"));

const vehicleValidation = [
  body("vehicleType").optional().isIn(["motorcycle", "car", "scooter", "other"]),
  body("brand").trim().notEmpty(),
  body("model").trim().notEmpty(),
  body("registrationNumber").trim().notEmpty(),
  body("fuelType").optional().isIn(["petrol", "diesel", "electric", "hybrid", "other"]),
  body("year").optional().isInt({ min: 1950, max: 2100 })
];

router.route("/")
  .post(vehicleValidation, validate, createVehicle)
  .get(getVehicles);

router.route("/:id")
  .get(param("id").isMongoId(), validate, getVehicle)
  .put(param("id").isMongoId(), vehicleValidation, validate, updateVehicle)
  .delete(param("id").isMongoId(), validate, deleteVehicle);

export default router;
