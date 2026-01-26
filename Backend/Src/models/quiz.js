import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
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

    is_published: {
      type: Boolean,
      default: false,
    },

    total_marks: {
      type: Number,
      default: 0, // auto-calculated
    },
  },
  { timestamps: true }
);

export default mongoose.models.Quiz ||
  mongoose.model("Quiz", quizSchema);