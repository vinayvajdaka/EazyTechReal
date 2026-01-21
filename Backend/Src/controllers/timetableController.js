  import Timetable from "../models/timetable.js";
  import Batch from "../models/batch.js";
  import User from "../models/user.js";

  /* ================= CREATE TIMETABLE ================= */
  export const createTimetable = async (req, res) => {
    try {
      const { batch_id, standard_id, days,teacher_id } = req.body;

      if (!batch_id || !standard_id || !days) {
        return res.status(400).json({
          success: false,
          message: "Batch, standard and timetable days are required",
        });
      }

      const batch = await Batch.findById(batch_id);
      if (!batch) {
        return res.status(404).json({
          success: false,
          message: "Batch not found",
        });
      }

      const exists = await Timetable.findOne({ batch_id });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: "Timetable already exists for this batch",
        });
      }

      const timetable = await Timetable.create({
        batch_id,
        standard_id,
        days,
      });

      console.log("days :",days.lectures)
      console.log("timetable:",timetable)
      return res.status(201).json({
        success: true,
        message: "Timetable created successfully",
        timetable,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };

  /* ================= UPDATE FULL TIMETABLE ================= */
  export const updateTimetable = async (req, res) => {
    try {
      const { id } = req.params;
      const { days } = req.body;

      console.log(days)

      const timetable = await Timetable.findById(id);
      if (!timetable) {
        return res.status(404).json({
          success: false,
          message: "Timetable not found",
        });
      }

      timetable.days = days;
      await timetable.save();

      return res.json({
        success: true,
        message: "Timetable updated successfully",
        timetable,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };

  /* ================= UPDATE SINGLE LECTURE ================= */
  export const updateLecture = async (req, res) => {
    try {
      const { timetable_id, day, lecture_index } = req.params;
      const lectureData = req.body;

      const timetable = await Timetable.findById(timetable_id);
      if (!timetable) {
        return res.status(404).json({
          success: false,
          message: "Timetable not found",
        });
      }

      const dayBlock = timetable.days.find((d) => d.day === day);
      if (!dayBlock || !dayBlock.lectures[lecture_index]) {
        return res.status(404).json({
          success: false,
          message: "Lecture not found",
        });
      }

      // 🔒 Only allow updating allowed fields
      dayBlock.lectures[lecture_index] = {
        subject_id:
          lectureData.subject_id ??
          dayBlock.lectures[lecture_index].subject_id,
        start_time:
          lectureData.start_time ??
          dayBlock.lectures[lecture_index].start_time,
        end_time:
          lectureData.end_time ??
          dayBlock.lectures[lecture_index].end_time,
      };

      await timetable.save();

      return res.json({
        success: true,
        message: "Lecture updated successfully",
        timetable,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };

  /* ================= DELETE TIMETABLE ================= */
  export const deleteTimetable = async (req, res) => {
    try {
      const { id } = req.params;

      const timetable = await Timetable.findById(id);
      if (!timetable) {
        return res.status(404).json({
          success: false,
          message: "Timetable not found",
        });
      }

      // 🔒 SAFETY CHECK
      const studentCount = await User.countDocuments({
        batch_id: timetable.batch_id,
        role: "student",
      });

      if (studentCount > 0) {
        return res.status(400).json({
          success: false,
          message:
            "Cannot delete timetable. Students are assigned to this batch.",
        });
      }

      await Timetable.deleteOne({ _id: id });

      return res.json({
        success: true,
        message: "Timetable deleted successfully",
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };


  export const getBatchTimetable = async (req, res) => {
    try {
      const { batch_id } = req.params;
  const timetable = await Timetable.findOne({ batch_id })
    .populate("days.lectures.subject_id", "name")
    .populate("days.lectures.teacher_id", "first_name last_name")
    .populate("batch_id", "name")
    .populate("standard_id", "name");



      if (!timetable) {
        return res.status(404).json({
          success: false,
          message: "Timetable not found",
        });
      }

      // 🔥 RESOLVE TEACHERS DYNAMICALLY
      for (const day of timetable.days) {
        for (const lec of day.lectures) {
          // If teacher already stored → skip
          if (lec.teacher_id) continue;

          if (!lec.subject_id) continue;

          const teacher = await User.findOne({
            role: "teacher",
            status: "active",
            assigned_subjects: lec.subject_id._id,
            assigned_standards: timetable.standard_id,
          }).select("first_name last_name");

          // Inject dynamically (DO NOT SAVE)
          if (teacher) {
            lec.teacher_id = teacher;
          }
        }
      }

      return res.json({
        success: true,
        timetable,
      });
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };


