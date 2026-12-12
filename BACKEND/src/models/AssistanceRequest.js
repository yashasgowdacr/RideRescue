import mongoose from "mongoose";

const assistanceRequestSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vehicle",
    required: true
  },
  mechanic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true
  },
  issueType: {
    type: String,
    enum: [
      "flat_tire",
      "battery",
      "engine",
      "fuel",
      "accident",
      "electrical",
      "other"
    ],
    required: true
  },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(value) {
          return value.length === 2 &&
            value[0] >= -180 && value[0] <= 180 &&
            value[1] >= -90 && value[1] <= 90;
        },
        message: "Location must contain [longitude, latitude]."
      }
    }
  },
  address: { type: String, trim: true, maxlength: 300, default: "" },
  status: {
    type: String,
    enum: ["pending", "accepted", "on_the_way", "in_progress", "completed", "cancelled"],
    default: "pending",
    index: true
  },
  acceptedAt: Date,
  completedAt: Date
  ,rating: { type: Number, min: 1, max: 5, default: null }
  ,review: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true });

assistanceRequestSchema.index({ location: "2dsphere" });

const AssistanceRequest = mongoose.model("AssistanceRequest", assistanceRequestSchema);
export default AssistanceRequest;
