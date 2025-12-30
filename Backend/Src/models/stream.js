import mongoose from "mongoose";

const streamSchema = new mongoose.Schema(
  {
    // Name of the stream: Science, Commerce, Arts, etc.
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Stream", streamSchema);
