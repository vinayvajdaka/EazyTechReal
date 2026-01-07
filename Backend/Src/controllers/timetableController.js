import Timetable from "../models/timetable.js";
import Batch from "../models/batch.js";
import User from "../models/user.js";

//Create TimeTable
export const createTimetable = async (req, res) => {
  try {
    const { batch_id, standard_id, days } = req.body;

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

//Update full timetable

export const updateTimetable = async (req, res) => {
  try {
    const { id } = req.params;
    const { days } = req.body;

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


//UPDATE SINGLE LECTURE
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

    const dayBlock = timetable.days.find(d => d.day === day);
    if (!dayBlock || !dayBlock.lectures[lecture_index]) {
      return res.status(404).json({
        success: false,
        message: "Lecture not found",
      });
    }

    dayBlock.lectures[lecture_index] = {
      ...dayBlock.lectures[lecture_index],
      ...lectureData,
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


//DELETE TIMETABLE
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

    // 🔒 SAFETY CHECK: students assigned to batch
    const studentCount = await User.countDocuments({
      batch_id: timetable.batch_id,
      role: "student",
    });

    if (studentCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete timetable. Students are assigned to this batch.",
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

//get batchtimetable

export const getBatchTimetable = async (req, res) => {
  try {
    const { batch_id } = req.params;

    const timetable = await Timetable.findOne({ batch_id })
      .populate("days.lectures.subject_id", "name")
      .populate("days.lectures.teacher_id", "first_name last_name");

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable not found",
      });
    }

    return res.json({
      success: true,
      message: "Timetable fetched successfully",
      timetable,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


