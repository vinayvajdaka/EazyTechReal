import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["complaint", "issue", "feedback", "other"],
      default: "issue",
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved"],
      default: "pending",
    },

    sender_role: {
      type: String,
      enum: ["student", "parent", "teacher"],
      required: true,
    },

    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    admin_response: {
      type: String,
      default: "",
    },

    responded_at: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);