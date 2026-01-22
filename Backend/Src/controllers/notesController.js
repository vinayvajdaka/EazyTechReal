import fs from "fs";
import path from "path";
import Note from "../models/notes.js";

/**
 * TEACHER: Upload Note
 * POST /notes
 */
export const uploadNotes = async (req, res) => {
  try {
    console.log("📥 uploadNotes START");
    console.log("📂 Multer files:", req.files);

    const teacherId = req.user.id;
    const { title, description, standard_id, subject_id } = req.body;

    if (!title || !standard_id || !subject_id) {
      return res.status(400).json({
        success: false,
        message: "Title, standard and subject are required",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one file",
      });
    }

    const files = req.files.map((file) => ({
      file_url: `/uploads/notes/${file.filename}`,
      file_type: file.mimetype.startsWith("image/")
        ? "image"
        : "pdf",
    }));

    console.log("📎 Parsed files:", files);

    const note = await Note.create({
      title,
      description,
      standard_id,
      subject_id,
      teacher_id: teacherId,
      files,
    });

    console.log("✅ Note created:", note._id);

    res.json({
      success: true,
      message: "Note uploaded successfully",
      note,
    });
  } catch (error) {
    console.error("❌ uploadNotes ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * TEACHER: Get Own Note
 * GET /notes/teacher
 */
export const getTeacherNotes = async (req, res) => {
  try {
    console.log("📄 getTeacherNotes");

    const teacherId = req.user.id;

    const notes = await Note.find({ teacher_id: teacherId })
      .populate("standard_id", "name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    console.log("📦 Note count:", notes.length);

    return res.json({
      success: true,
      notes,
    });
  } catch (error) {
    console.error("❌ getTeacherNotes ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


/**
 * STUDENT: View Note
 * GET /notes/student
 */
export const getStudentNotes = async (req, res) => {
  try {
    console.log("🎓 getStudentNotes");

    const student = req.currentUser;

    if (!student.standard_id) {
      return res.json({
        success: true,
        notes: [],
      });
    }

    const notes = await Note.find({
      standard_id: student.standard_id,
    })
      .populate("teacher_id", "first_name last_name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    console.log("📦 Student notes:", notes.length);

    return res.json({
      success: true,
      notes,
    });
  } catch (error) {
    console.error("❌ getStudentNotes ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * PARENT: View Child Note
 * GET /notes/parent/:childId
 */
export const getParentChildNotes = async (req, res) => {
  try {
    console.log("👪 getParentChildNotes");

    const parent = req.currentUser;
    const { childId } = req.params;

    if (!parent.children?.includes(childId)) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized child access",
      });
    }

    const child = await User.findById(childId);

    if (!child?.standard_id) {
      return res.json({
        success: true,
        notes: [],
      });
    }

    const notes = await Note.find({
      standard_id: child.standard_id,
    })
      .populate("teacher_id", "first_name last_name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    console.log("📦 Child notes:", notes.length);

    return res.json({
      success: true,
      notes,
    });
  } catch (error) {
    console.error("❌ getParentChildNotes ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * ADMIN: View All Note
 * GET /notes/admin
 */
export const getAllNotesAdmin = async (req, res) => {
  try {
    console.log("🛠 Admin getAllNotes");

    const notes = await Note.find()
      .populate("teacher_id", "first_name last_name")
      .populate("standard_id", "name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      notes,
    });
  } catch (error) {
    console.error("❌ getAllNotesAdmin ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * DELETE Note
 * DELETE /notes/:id
 */
export const deleteNote = async (req, res) => {
  try {
    console.log("🗑 deleteNote");

    const { id } = req.params;
    const user = req.user;

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    // Teacher can delete only own
    if (user.role === "teacher" && note.teacher_id.toString() !== user.id) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to delete this note",
      });
    }

    await note.deleteOne();

    console.log("✅ Note deleted:", id);

    return res.json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("❌ deleteNote ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




/* ================= UPDATE NOTE ================= */
export const updateNote = async (req, res) => {
  try {
    console.log("🟡 UPDATE NOTE START");

    const noteId = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;

    console.log("📝 Note ID:", noteId);
    console.log("👤 User:", userId, role);

    const note = await Note.findById(noteId);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    /* 🔐 AUTH CHECK (FIXED) */
    if (
      role !== "admin" &&
      note.teacher_id.toString() !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to update this note",
      });
    }

    /* ================= UPDATE FIELDS ================= */
    const { title, description, standard_id, subject_id } = req.body;

    if (title) note.title = title;
    if (description) note.description = description;
    if (standard_id) note.standard_id = standard_id;
    if (subject_id) note.subject_id = subject_id;

    /* ================= FILE UPDATE ================= */
    if (req.files && req.files.length > 0) {
      console.log("📂 Replacing old files");

      // delete old files
      for (const f of note.files) {
        const fullPath = path.join(process.cwd(), f.file_url);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // add new files (MATCH SCHEMA)
      note.files = req.files.map((file) => ({
        file_url: `/uploads/notes/${file.filename}`,
        file_type: file.mimetype.startsWith("image/")
          ? "image"
          : "pdf",
      }));
    }

    await note.save();

    console.log("✅ NOTE UPDATED");

    res.json({
      success: true,
      message: "Note updated successfully",
      note,
    });
  } catch (err) {
    console.error("❌ Update note error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};