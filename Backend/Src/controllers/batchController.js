import Batch from "../models/batch.js";
import User from "../models/user.js";

// CREATE BATCH
export const createBatch = async (req, res) => {
  try {
    const { name, standard_id } = req.body;

    if (!name || !standard_id) {
      return res.status(400).json({
        success: false,
        message: "Name & standard_id required",
      });
    }

    const batch = await Batch.create({ name, standard_id });

    return res.status(201).json({
      success: true,
      message: "Batch created successfully",
      batch,
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Batch with this name already exists for this standard",
      });
    }

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// GET ALL BATCHES (Admin + Teacher)
export const getAllBatches = async (req, res) => {
  try {
    const batches = await Batch.find()
      .populate("standard_id")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      batches,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// GET ONE BATCH BY ID (body-based)
export const getBatchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Batch id is required",
      });
    }

    const batch = await Batch.findById(id).populate("standard_id");

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    return res.json({
      success: true,
      batch,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// UPDATE BATCH (name & standard only)
export const updateBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, standard_id } = req.body;

    if (!id || !name || !standard_id) {
      return res.status(400).json({
        success: false,
        message: "Batch id, name and standard_id are required",
      });
    }

    const batch = await Batch.findById(id);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    // 🔴 DUPLICATE CHECK
    const exists = await Batch.findOne({
      _id: { $ne: id },
      name: name.trim(),
      standard_id,
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Batch with this name already exists for this standard",
      });
    }

    batch.name = name.trim();
    batch.standard_id = standard_id;

    await batch.save();

    return res.json({
      success: true,
      message: "Batch updated successfully",
      batch,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


//Disable Batch
// TOGGLE BATCH STATUS (ACTIVATE / DEACTIVATE)
export const disableBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body; 

    console.log(`Reached : ${id}`)

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "is_active boolean is required",
      });
    }

    const batch = await Batch.findByIdAndUpdate(
      id,
      { is_active },
      { new: true }
    );

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    // If deactivating → unassign students
    if (!is_active) {
      await User.updateMany(
        { batch_id: id, role: "student" },
        { batch_id: null }
      );
    }

    return res.json({
      success: true,
      message: `Batch ${is_active ? "activated" : "deactivated"} successfully`,
      batch,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


/// ASSIGN MULTIPLE STUDENTS TO A BATCH (with full validation)
export const assignStudentsToBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;  // <-- using your style
    const { student_ids } = req.body;

    // ---- BASIC VALIDATIONS ----
    if (!student_ids || !Array.isArray(student_ids) || student_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "student_ids must be a non-empty array",
      });
    }

    if (!batch_id) {
      return res.status(400).json({
        success: false,
        message: "batch_id is required",
      });
    }

    // ---- CHECK BATCH EXISTS AND ACTIVE ----
    const batch = await Batch.findById(batch_id);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found",
      });
    }

    if (!batch.is_active) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign students to an inactive batch",
      });
    }

    // ---- GET ALL USERS PROVIDED ----
    const users = await User.find({ _id: { $in: student_ids } });

    let eligible = [];
    let failed = [];

    users.forEach((user) => {
      if (!user) {
        failed.push({ id: user._id, reason: "User not found" });
        return;
      }

      if (user.role !== "student") {
        failed.push({ id: user._id, reason: "User is not a student" });
        return;
      }

      if (user.status !== "active") {
        failed.push({ id: user._id, reason: "Student is not active" });
        return;
      }

      if (user.batch_id) {
        failed.push({ id: user._id, reason: "Student already assigned to another batch" });
        return;
      }

      eligible.push(user._id);
    });

    // ---- IF NO ELIGIBLE STUDENTS ----
    if (eligible.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid students found to assign",
        failed,
      });
    }

    // ---- ASSIGN ONLY ELIGIBLE STUDENTS ----
    const result = await User.updateMany(
      { _id: { $in: eligible } },
      { batch_id }
    );

    return res.json({
      success: true,
      message: "Assign operation completed",
      assignedCount: result.modifiedCount,
      assignedStudents: eligible,
      failed,  // contains reasons why some were skipped
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

//  GET STUDENTS ASSIGNED TO A BATCH
export const getStudentsOfBatch = async (req, res) => {
  try {
    const { batch_id } = req.params;

    if (!batch_id) {
      return res.status(400).json({
        success: false,
        message: "batch_id is required",
      });
    }

    const students = await User.find({
      role: "student",
      batch_id: batch_id,
      status: "active",
    })
      .select("first_name last_name username standard_id batch_id")
      .populate("standard_id", "name");

    return res.json({
      success: true,
      students,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// REMOVE STUDENT FROM BATCH
export const removeStudentFromBatch = async (req, res) => {
  try {
    const { student_id } = req.params;

    const student = await User.findById(student_id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (student.role !== "student") {
      return res.status(400).json({
        success: false,
        message: "User is not a student",
      });
    }

    if (!student.batch_id) {
      return res.status(400).json({
        success: false,
        message: "Student is not assigned to any batch",
      });
    }

    student.batch_id = null;
    await student.save();

    return res.json({
      success: true,
      message: "Student removed from batch successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


