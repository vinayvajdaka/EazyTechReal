import mongoose from "mongoose";

/* ---------------- LECTURE SUB-SCHEMA ---------------- */
const lectureSchema = new mongoose.Schema(
  {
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

    start_time: {
      type: String, // "07:00"
      required: true,
    },

    end_time: {
      type: String, // "08:00"
      required: true,
    },

    room: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

/* ---------------- DAY SUB-SCHEMA ---------------- */
const daySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ["mon", "tue", "wed", "thu", "fri", "sat"],
      required: true,
    },

    lectures: {
      type: [lectureSchema],
      default: [],
    },
  },
  { _id: false }
);

/* ---------------- MAIN TIMETABLE SCHEMA ---------------- */
const timetableSchema = new mongoose.Schema(
  {
    batch_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
      unique: true, // 🔥 one timetable per batch
    },

    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      required: true,
    },

    days: {
      type: [daySchema],
      required: true,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Timetable", timetableSchema);
