import mongoose from "mongoose";

const feesStructureSchema = new mongoose.Schema(
  {
    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true,
      unique: true,
    },

    total_amount: {
      type: Number,
      required: true,
    },

    due_date: {
      type: Date,
    },

    note: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("FeesStructure", feesStructureSchema);