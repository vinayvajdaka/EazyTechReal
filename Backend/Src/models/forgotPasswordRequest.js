import mongoose from "mongoose";

const forgotPasswordSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    role: {
      type: String,
      enum: ["student", "teacher", "parent"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "resolved"],
      default: "pending",
    },

    resolved_at: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model(
  "ForgotPasswordRequest",
  forgotPasswordSchema
);