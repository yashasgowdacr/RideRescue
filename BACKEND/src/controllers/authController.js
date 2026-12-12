import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";
import { toGeoJSON } from "../utils/geo.js";
import crypto from "node:crypto";
import { generateRefreshToken } from "../utils/generateToken.js";
import { recordAudit } from "../utils/audit.js";

const refreshCookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 60 * 60 * 1000 };

async function setRefreshCookie(user, res) {
  const refreshToken = generateRefreshToken();
  user.refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
  await user.save({ validateBeforeSave: false });
  res.cookie("rr_refresh", refreshToken, refreshCookieOptions);
}

function publicUser(user) {
  const data = user.toObject ? user.toObject() : user;
  delete data.password;
  return data;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, specializations, serviceCategories, location } = req.body;

  // Public registration cannot create administrators.
  const selectedRole = role === "mechanic" ? "mechanic" : "customer";

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(409);
    throw new Error("An account with this email already exists.");
  }

  const userData = {
    name,
    email,
    password,
    phone,
    role: selectedRole
  };

  if (selectedRole === "mechanic") {
    userData.specializations = Array.isArray(specializations) ? specializations : [];
    userData.serviceCategories = Array.isArray(serviceCategories) ? serviceCategories : [];
    if (location?.latitude != null && location?.longitude != null) {
      userData.location = toGeoJSON(location);
    }
  }

  const user = await User.create(userData);
  const token = generateToken(user._id);
  await setRefreshCookie(user, res);
  await recordAudit({ req, actor: user._id, action: "REGISTER", resource: "User", resourceId: user._id });

  res.status(201).json({
    success: true,
    message: "Registration successful.",
    token,
    user: publicUser(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  await setRefreshCookie(user, res);
  await recordAudit({ req, actor: user._id, action: "LOGIN", resource: "User", resourceId: user._id });

  res.status(200).json({
    success: true,
    message: "Login successful.",
    token: generateToken(user._id),
    user: publicUser(user)
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.rr_refresh;
  if (!token) { res.status(401); throw new Error("Refresh session not found."); }
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ refreshTokenHash: hash }).select("+refreshTokenHash");
  if (!user) { res.status(401); throw new Error("Refresh session is invalid or expired."); }
  await setRefreshCookie(user, res);
  res.json({ success: true, token: generateToken(user._id), user: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.rr_refresh;
  if (token) {
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({ refreshTokenHash: hash }).select("+refreshTokenHash");
    if (user) {
      await User.updateOne({ _id: user._id }, { $set: { refreshTokenHash: null } });
      await recordAudit({ req, actor: user._id, action: "LOGOUT", resource: "User", resourceId: user._id });
    }
  }
  res.clearCookie("rr_refresh", refreshCookieOptions);
  res.json({ success: true, message: "Logged out." });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone"];
  for (const field of allowed) {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  }

  if (req.user.role === "mechanic") {
    if (Array.isArray(req.body.specializations)) req.user.specializations = req.body.specializations;
    if (Array.isArray(req.body.serviceCategories)) req.user.serviceCategories = req.body.serviceCategories;
    if (req.body.location?.latitude != null && req.body.location?.longitude != null) {
      req.user.location = toGeoJSON(req.body.location);
    }
  }

  await req.user.save();
  res.json({ success: true, message: "Profile updated.", user: req.user });
});
