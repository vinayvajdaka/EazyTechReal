import Attendance from "../models/attendance.js";
import User from "../models/user.js";
import Timetable from "../models/timetable.js";

/* =========================================
   TEACHER → TAKE / UPDATE ATTENDANCE
   ========================================= */
export const takeAttendance = async (req, res) => {
  try {
    const teacher = req.currentUser;

    const {
      date,
      standard_id,
      batch_id,
      subject_id,
      records, // [{ student_id, status }]
    } = req.body;

    if (!records || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Attendance records required",
      });
    }

    /* ===== 1️⃣ CHECK TIMETABLE ===== */
    const dayName = new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
    });

    const timetable = await Timetable.findOne({
      standard_id,
      batch_id,
      is_active: true,
      "days.day": dayName,
      "days.lectures.subject_id": subject_id,
      "days.lectures.teacher_id": teacher._id,
    });

    if (!timetable) {
      return res.status(403).json({
        success: false,
        message: "No timetable lecture found for today",
      });
    }

    /* ===== 2️⃣ VALIDATE STUDENTS ===== */
    const studentIds = records.map((r) => r.student_id);

    const validStudents = await User.find({
      _id: { $in: studentIds },
      role: "student",
      status: "active",
      standard_id,
      batch_id,
    }).select("_id");

    if (validStudents.length !== records.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid students in attendance list",
      });
    }

    /* ===== 3️⃣ UPSERT ATTENDANCE ===== */
    const ops = records.map((r) => ({
      updateOne: {
        filter: {
          date,
          student_id: r.student_id,
          subject_id,
        },
        update: {
          date,
          standard_id,
          batch_id,
          subject_id,
          teacher_id: teacher._id,
          student_id: r.student_id,
          status: r.status,
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);

    res.json({
      success: true,
      message: "Attendance saved successfully",
    });
  } catch (err) {
    console.error("Take attendance error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getStudentAttendance = async (req, res) => {
  try {
    const student = req.currentUser;

    const attendance = await Attendance.find({
      student_id: student._id,
    })
      .populate("subject_id", "name")
      .populate("teacher_id", "first_name last_name")
      .sort({ date: -1 });

    res.json({
      success: true,
      attendance,
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};


export const getChildAttendance = async (req, res) => {
  try {
    const parent = req.currentUser;
    const { child_id } = req.query;

    if (!parent.children?.includes(child_id)) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized child access",
      });
    }

    const attendance = await Attendance.find({
      student_id: child_id,
    })
      .populate("subject_id", "name")
      .sort({ date: -1 });

    res.json({
      success: true,
      attendance,
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

export const getAttendanceAdmin = async (req, res) => {
  try {
    const { standard_id, batch_id, student_id } = req.query;

    const filter = {};
    if (standard_id) filter.standard_id = standard_id;
    if (batch_id) filter.batch_id = batch_id;
    if (student_id) filter.student_id = student_id;

    const attendance = await Attendance.find(filter)
      .populate("student_id", "first_name last_name")
      .populate("subject_id", "name")
      .sort({ date: -1 });

    res.json({
      success: true,
      attendance,
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

export const getAttendanceSummary = async (req, res) => {
  try {
    const { student_id } = req.query;

    const total = await Attendance.countDocuments({ student_id });
    const present = await Attendance.countDocuments({
      student_id,
      status: "present",
    });

    const percentage =
      total === 0 ? 0 : Math.round((present / total) * 100);

    res.json({
      success: true,
      total,
      present,
      percentage,
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};