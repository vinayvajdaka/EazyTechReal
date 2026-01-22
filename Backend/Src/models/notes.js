import mongoose from "mongoose";

const noteFileSchema = new mongoose.Schema(
  {
    file_url: {
      type: String,
      required: true,
    },
    file_type: {
      type: String,
      enum: ["pdf", "image"],
      required: true,
    },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    files: {
      type: [noteFileSchema],
      validate: [(v) => v.length > 0, "At least one file is required"],
    },

    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true,
    },

    subject_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },

    teacher_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);