import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true,
    }
  },
  { timestamps: true }
);

// Subject name must be unique inside a standard
subjectSchema.index({ name: 1, standard_id: 1 }, { unique: true });

export default mongoose.model("Subject", subjectSchema);
