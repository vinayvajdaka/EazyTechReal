import mongoose from "mongoose";
const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true
    },

    is_active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Prevent same batch name inside same standard
batchSchema.index({ name: 1, standard_id: 1 }, { unique: true });

export default mongoose.model("Batch", batchSchema);
