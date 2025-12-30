import Subject from "../models/subject.js";
import Standard from "../models/standard.js";
import mongoose from "mongoose";
import User from "../models/user.js";

// Create subject
export const createSubject = async (req, res) => {
  try {
    let { name, standard_id } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    if (!standard_id) {
      return res.status(400).json({ success: false, message: "standard_id is required" });
    }

    standard_id = standard_id.trim();

    if (!mongoose.Types.ObjectId.isValid(standard_id)) {
      return res.status(400).json({ success: false, message: "Invalid standard_id format" });
    }

    const stdExists = await Standard.findById(standard_id);
    if (!stdExists) {
      return res.status(400).json({ success: false, message: "Invalid standard_id" });
    }

    const exists = await Subject.findOne({ name, standard_id });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Subject already exists for this standard",
      });
    }

    const newSubject = await Subject.create({ name, standard_id });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: newSubject,
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all subjects
export const getSubjects = async (req, res) => {
  try {
    const list = await Subject.find()
      .populate("standard_id", "name");

    res.json({ success: true, data: list });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single subject
export const getSubjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid subject_id format" });
    }

    const subject = await Subject.findById(id)
      .populate("standard_id", "name");

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    res.json({ success: true, data: subject });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update subject
export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    let { name, standard_id } = req.body;

    if(name.trim()==""){
        return res.status(400).json({ success: false, message: "Name Required !" });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid subject_id format" });
    }

    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    let updateData = {};

    if (name) {
      updateData.name = name;

      // check duplicate if name changes
      const duplicate = await Subject.findOne({
        _id: { $ne: id },
        name,
        standard_id: standard_id || subject.standard_id,
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another subject already exists for this standard",
        });
      }
    }

    if (standard_id) {
      standard_id = standard_id.trim();

      if (!mongoose.Types.ObjectId.isValid(standard_id)) {
        return res.status(400).json({ success: false, message: "Invalid standard_id format" });
      }

      const stdExists = await Standard.findById(standard_id);
      if (!stdExists) {
        return res.status(400).json({ success: false, message: "Invalid standard_id" });
      }

      updateData.standard_id = standard_id;
    }

    const updated = await Subject.findByIdAndUpdate(id, updateData, { new: true });

    res.json({
      success: true,
      message: "Subject updated successfully",
      data: updated,
    });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// ---------------------- DELETE SUBJECT ----------------------
export const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject_id format",
      });
    }

    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    // Check if any teacher is assigned this subject
    const teacherCount = await User.countDocuments({
      role: "teacher",
      assigned_subjects: id,
    });

    if (teacherCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete subject because teachers are assigned",
        linkedTeachers: teacherCount,
      });
    }

    // (Optional) Check if subject is used in timetable
    // const timetableCount = await Timetable.countDocuments({ subject_id: id });
    // if (timetableCount > 0) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Cannot delete subject because timetable entries exist",
    //   });
    // }

    await Subject.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "Subject deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

