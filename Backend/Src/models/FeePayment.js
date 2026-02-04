import mongoose from "mongoose";

const feePaymentSchema = new mongoose.Schema(
  {
    student_fee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentFees",
      required: true,
    },

    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    mode: {
      type: String,
      enum: ["online", "offline"],
      required: true,
    },

    method: {
      type: String,
      enum: ["upi", "card", "netbanking", "cash", "manual"],
    },

    razorpay_order_id: String,
    razorpay_payment_id: String,

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    added_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // admin for offline
    },
  },
  { timestamps: true }
);

export default mongoose.model("FeePayment", feePaymentSchema);