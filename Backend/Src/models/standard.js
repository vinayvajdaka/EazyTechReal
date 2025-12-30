import mongoose from "mongoose";

const standardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    stream_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stream",
      required: false,
      default: undefined  // <-- does NOT show field if not set
    },
  },
  { timestamps: true }
);

export default mongoose.model("Standard", standardSchema);
