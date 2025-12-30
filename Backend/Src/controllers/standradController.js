import Standard from "../models/standard.js";
import Stream from "../models/stream.js";
import Subject from "../models/subject.js";
import User from "../models/user.js";
import Batch from "../models/batch.js";
import mongoose from "mongoose";

// Create standard
export const createStandard = async (req, res) => {
  try {
    const { name, stream_id } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    if (stream_id) {
      const streamExists = await Stream.findById(stream_id);
      if (!streamExists) {
        return res.status(400).json({ success: false, message: "Invalid stream_id" });
      }
    }

    const exists = await Standard.findOne({ name, stream_id });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Standard already exists for this stream",
      });
    }

    // Build payload without adding nulls
    let payload = { name };
    if (stream_id) payload.stream_id = stream_id;

    const newStandard = await Standard.create(payload);

    res.status(201).json({
      success: true,
      message: "Standard created successfully",
      data: newStandard,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get all standards
export const getStandards = async (req, res) => {
  try {
    const list = await Standard.find().populate("stream_id", "name");
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get single standard
export const getStandardById = async (req, res) => {
  try {
    const { id } = req.params;
    const standard = await Standard.findById(id).populate("stream_id", "name");

    if (!standard) {
      return res.status(404).json({ success: false, message: "Standard not found" });
    }

    res.json({ success: true, data: standard });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update standard
export const updateStandard = async (req, res) => {
  try {
    const { id } = req.params;
    let { name, stream_id } = req.body;

    const standard = await Standard.findById(id);
    if (!standard) {
      return res
        .status(404)
        .json({ success: false, message: "Standard not found" });
    }

    const updateData = {};
    const unsetData = {};

    // Update name
    if (name) {
      updateData.name = name.trim();
    }

    // Case 1: Remove stream
    if (stream_id === "" || stream_id === null) {
      unsetData.stream_id = "";
    }

    // Case 2: Update stream
    else if (stream_id) {
      stream_id = stream_id.trim();

      if (!mongoose.Types.ObjectId.isValid(stream_id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid stream_id format",
        });
      }

      const streamExists = await Stream.findById(stream_id);
      if (!streamExists) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid stream_id" });
      }

      updateData.stream_id = stream_id;
    }

    const finalUpdate = {};
    if (Object.keys(updateData).length) finalUpdate.$set = updateData;
    if (Object.keys(unsetData).length) finalUpdate.$unset = unsetData;

    const updated = await Standard.findByIdAndUpdate(
      id,
      finalUpdate,
      { new: true }
    );

    res.json({
      success: true,
      message: "Standard updated successfully",
      data: updated,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// ---------------------- DELETE STANDARD ----------------------
export const deleteStandard = async (req, res) => {
  try {
    const { id } = req.params;

    const standard = await Standard.findById(id);
    if (!standard) {
      return res.status(404).json({
        success: false,
        message: "Standard not found",
      });
    }

    // Check if any subjects belong to this standard
    const subjectCount = await Subject.countDocuments({ standard_id: id });

    if (subjectCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete standard because subjects exist",
        linkedSubjects: subjectCount,
      });
    }

    // Check if any batches belong to this standard
    const batchCount = await Batch.countDocuments({ standard_id: id });

    if (batchCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete standard because batches exist",
        linkedBatches: batchCount,
      });
    }

    // Check if any students are assigned to this standard
    const studentCount = await User.countDocuments({
      standard_id: id,
      role: "student",
    });

    if (studentCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete standard because students are assigned",
        linkedStudents: studentCount,
      });
    }

    // Safe delete
    await Standard.findByIdAndDelete(id);

    return res.json({
      success: true,
      message: "Standard deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

