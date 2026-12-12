import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  vehicleType: {
    type: String,
    enum: ["motorcycle", "car", "scooter", "other"],
    default: "motorcycle"
  },
  brand: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  registrationNumber: { type: String, required: true, uppercase: true, trim: true },
  fuelType: {
    type: String,
    enum: ["petrol", "diesel", "electric", "hybrid", "other"],
    default: "petrol"
  },
  year: { type: Number, min: 1950, max: 2100 }
}, { timestamps: true });

vehicleSchema.index({ owner: 1, registrationNumber: 1 }, { unique: true });

const Vehicle = mongoose.model("Vehicle", vehicleSchema);
export default Vehicle;
