import mongoose from "mongoose";

const studentFeesSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true,
    },

    total_amount: {
      type: Number,
      required: true,
    },

    paid_amount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
    },

    last_updated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // admin
    },
  },
  { timestamps: true }
);

/* One student → one standard → one fee record */
studentFeesSchema.index(
  { student_id: 1, standard_id: 1 },
  { unique: true }
);

export default mongoose.model("StudentFees", studentFeesSchema);