import { Router } from "express";
import { body } from "express-validator";
import { register, login, refresh, logout, getMe, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.post("/register", [
  body("name").trim().isLength({ min: 2, max: 80 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters."),
  body("phone").trim().notEmpty(),
  body("role").optional().isIn(["customer", "mechanic"]),
  body("location.latitude").if(body("location").exists()).optional().isFloat({ min: -90, max: 90 }),
  body("location.longitude").if(body("location").exists()).optional().isFloat({ min: -180, max: 180 })
], validate, register);

router.post("/login", [
  body("email").isEmail().normalizeEmail(),
  body("password").notEmpty()
], validate, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.get("/me", protect, getMe);
router.put("/profile", protect, [
  body("name").optional().trim().isLength({ min: 2, max: 80 }),
  body("phone").optional().trim().notEmpty()
], validate, updateProfile);

export default router;
