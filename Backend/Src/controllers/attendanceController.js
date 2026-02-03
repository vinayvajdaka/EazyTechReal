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

    if (!date || !standard_id || !batch_id || !subject_id) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    if (!records || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Attendance records required",
      });
    }

    /* ================= DAY FIX ================= */
    const DAY_MAP = {
      Sunday: "sun",
      Monday: "mon",
      Tuesday: "tue",
      Wednesday: "wed",
      Thursday: "thu",
      Friday: "fri",
      Saturday: "sat",
    };

    const fullDay = new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
    });

    const dayName = DAY_MAP[fullDay];

    /* ================= DATE NORMALIZATION ================= */
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    console.log("🧪 Attendance validation:", {
      fullDay,
      dayName,
      normalizedDate,
      standard_id,
      batch_id,
      subject_id,
      teacher: teacher._id,
    });

    /* ================= 1️⃣ TIMETABLE CHECK ================= */
    const timetable = await Timetable.findOne({
      standard_id,
      batch_id,
      is_active: true,
      "days.day": dayName,
      "days.lectures.subject_id": subject_id,
      "days.lectures.teacher_id": teacher._id,
    });

    if (!timetable) {
      console.log("❌ Timetable not found");
      return res.status(403).json({
        success: false,
        message: "No timetable lecture found for today",
      });
    }

    console.log("✅ Timetable verified");

    /* ================= 2️⃣ VALIDATE STUDENTS ================= */
    const studentIds = records.map((r) => r.student_id);

    const validStudents = await User.find({
      _id: { $in: studentIds },
      role: "student",
      status: "active",
      standard_id,
      batch_id,
    }).select("_id");

    if (validStudents.length !== records.length) {
      console.log("❌ Student validation failed");
      return res.status(400).json({
        success: false,
        message: "Invalid students in attendance list",
      });
    }

    console.log("✅ Students validated:", validStudents.length);

    /* ================= 3️⃣ UPSERT ATTENDANCE ================= */
    const ops = records.map((r) => ({
      updateOne: {
        filter: {
          date: normalizedDate,
          student_id: r.student_id,
          subject_id,
        },
        update: {
          date: normalizedDate,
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

    console.log("✅ Attendance upsert completed");

    return res.json({
      success: true,
      message: "Attendance saved successfully",
    });
  } catch (err) {
    console.error("❌ Take attendance error:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* =========================================
   TEACHER → GET STUDENTS BY BATCH
   ========================================= */
export const getAttendanceStudents = async (req, res) => {
  try {
    const teacher = req.currentUser;
    const { batch_id } = req.query;

    if (!batch_id) {
      return res.status(400).json({
        success: false,
        message: "batch_id required",
      });
    }

    const students = await User.find({
      role: "student",
      status: "active",
      batch_id,
    }).select("first_name last_name");

    res.json({
      success: true,
      students,
    });
  } catch (err) {
    console.error("Load students error:", err);
    res.status(500).json({ success: false });
  }
};

export const getLectureAttendance = async (req, res) => {
  try {
    const { date, subject_id, batch_id } = req.query;

    if (!date || !subject_id || !batch_id) {
      return res.status(400).json({
        success: false,
        message: "Missing required params",
      });
    }

    /* 🔥 NORMALIZE DAY RANGE */
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    console.log("🗓️ Attendance date range:", start, end);

    const attendance = await Attendance.find({
      batch_id,
      subject_id,
      date: { $gte: start, $lte: end },
    }).select("student_id status");

    console.log(
      "📦 Existing attendance records:",
      attendance.length
    );

    res.json({
      success: true,
      attendance,
    });
  } catch (err) {
    console.error("❌ getLectureAttendance error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* =========================================
   TEACHER → TODAY'S LECTURES (FROM TIMETABLE)
   ========================================= */
export const getTeacherTodayLectures = async (req, res) => {
  try {
    const teacher = req.currentUser;

    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
    });

    const timetables = await Timetable.find({
      is_active: true,
      "days.day": today,
      "days.lectures.teacher_id": teacher._id,
    })
      .populate("standard_id")
      .populate("batch_id")
      .populate("days.lectures.subject_id");

    const lectures = [];

    timetables.forEach((tt) => {
      tt.days.forEach((d) => {
        if (d.day !== today) return;

        d.lectures.forEach((lec) => {
          if (String(lec.teacher_id) === String(teacher._id)) {
            lectures.push({
              standard_id: tt.standard_id,
              batch_id: tt.batch_id,
              lecture: lec,
            });
          }
        });
      });
    });

    res.json({
      success: true,
      lectures,
    });
  } catch (err) {
    console.error("Today lectures error:", err);
    res.status(500).json({ success: false });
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
    let studentId;

    if (req.currentUser.role === "student") {
      studentId = req.currentUser._id;
    } else {
      studentId = req.query.student_id;
    }

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "student_id required",
      });
    }

    const total = await Attendance.countDocuments({
      student_id: studentId,
    });

    const present = await Attendance.countDocuments({
      student_id: studentId,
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