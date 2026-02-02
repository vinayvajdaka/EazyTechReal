// controllers/teacherController.js
import User from "../models/user.js";
import Subject from "../models/subject.js";
import mongoose from "mongoose";
import Timetable from "../models/timetable.js";

export const getTeacherSubjects = async (req, res) => {
  try {
    const { teacherId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher id",
      });
    }

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    const subjects = await Subject.find({
      _id: { $in: teacher.assigned_subjects },
    }).populate("standard_id", "name");

    return res.json({
      success: true,
      subjects,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};





/* ================= TEACHER TIMETABLE ================= */
export const getTeacherTimetable = async (req, res) => {
  try {
    const teacherId = req.user.id; // ✅ from authMiddleware

    console.log("👤 Teacher ID:", teacherId);

    const timetables = await Timetable.find({
      is_active: true,
    })
      .populate("batch_id", "name")
      .populate("standard_id", "name")
      .populate("days.lectures.subject_id", "name");

    console.log("📦 Total timetables fetched:", timetables.length);

    const result = [];

    timetables.forEach((tt, tIndex) => {
      console.log(
        `📘 Timetable ${tIndex + 1}:`,
        tt.standard_id?.name,
        tt.batch_id?.name
      );

      tt.days.forEach((dayObj) => {
        console.log(`  📆 Day: ${dayObj.day}`);

        dayObj.lectures.forEach((lec, lIndex) => {
          if (!lec.teacher_id) {
            console.log("    ⛔ Lecture skipped (no teacher)");
            return;
          }

          // IMPORTANT: teacher_id is ObjectId
          if (lec.teacher_id.toString() !== teacherId) {
            console.log(
              "    ❌ Other teacher lecture skipped:",
              lec.teacher_id.toString()
            );
            return;
          }

          console.log("    ✅ Lecture matched");

          result.push({
  standard_id: tt.standard_id._id,
  standard_name: tt.standard_id.name,

  batch_id: tt.batch_id._id,        // ✅ FIX
  batch_name: tt.batch_id.name,

  subject_id: lec.subject_id?._id,  // ✅ FIX
  subject: lec.subject_id?.name || "—",

  day: dayObj.day,
  start_time: lec.start_time,
  end_time: lec.end_time,
});
        });
      });
    });

    console.log("🎯 Final lectures sent:", result.length);

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("❌ Teacher timetable error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
