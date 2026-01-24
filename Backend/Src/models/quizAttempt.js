import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema(
  {
    quiz_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },

    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    answers: [
      {
        question_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "QuizQuestion",
        },
        selected_option: {
          type: String,
          enum: ["A", "B", "C", "D"],
        },
        is_correct: Boolean,
        marks_awarded: Number,
      },
    ],

    total_score: {
      type: Number,
      required: true,
    },

    percentage: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

quizAttemptSchema.index({ quiz_id: 1, student_id: 1 }, { unique: true });

export default mongoose.models.QuizAttempt ||
  mongoose.model("QuizAttempt", quizAttemptSchema);