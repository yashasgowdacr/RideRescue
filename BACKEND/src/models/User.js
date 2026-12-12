import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const pointSchema = new mongoose.Schema({
  type: { type: String, enum: ["Point"], default: "Point" },
  coordinates: {
    type: [Number],
    validate: {
      validator(value) {
        return value.length === 2 &&
          value[0] >= -180 && value[0] <= 180 &&
          value[1] >= -90 && value[1] <= 90;
      },
      message: "Location coordinates must be [longitude, latitude]."
    }
  }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  phone: { type: String, required: true, trim: true },
  role: { type: String, enum: ["customer", "mechanic", "admin"], default: "customer" },

  // Mechanic-specific fields
  specializations: [{ type: String, trim: true }],
  serviceCategories: [{ type: String, trim: true }],
  yearsExperience: { type: Number, min: 0, max: 80, default: 0 },
  refreshTokenHash: { type: String, select: false, default: null },
  location: { type: pointSchema, default: undefined },
  isAvailable: { type: Boolean, default: false },
  averageRating: { type: Number, min: 0, max: 5, default: 0 },
  totalRatings: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

userSchema.index({ location: "2dsphere" });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
