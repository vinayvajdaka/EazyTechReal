import fs from "fs";
import path from "path";
import Note from "../models/notes.js";

/**
 * TEACHER: Upload Notes
 * POST /notes
 */
export const uploadNotes = async (req, res) => {
  try {
    console.log("📥 uploadNotes START");

    const teacherId = req.user.id;
    const { title, description, standard_id, subject_id } = req.body;

    console.log("👨‍🏫 Teacher:", teacherId);
    console.log("📚 Payload:", req.body);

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
      filename: file.filename,
      path: `/uploads/notes/${file.filename}`,
      mimetype: file.mimetype,
      size: file.size,
    }));

    console.log("📎 Files:", files);

    const note = await Notes.create({
      title,
      description,
      standard_id,
      subject_id,
      teacher_id: teacherId,
      files,
    });

    console.log("✅ Note created:", note._id);

    return res.json({
      success: true,
      message: "Notes uploaded successfully",
      note,
    });
  } catch (error) {
    console.error("❌ uploadNotes ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * TEACHER: Get Own Notes
 * GET /notes/teacher
 */
export const getTeacherNotes = async (req, res) => {
  try {
    console.log("📄 getTeacherNotes");

    const teacherId = req.user.id;

    const notes = await Notes.find({ teacher_id: teacherId })
      .populate("standard_id", "name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    console.log("📦 Notes count:", notes.length);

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
 * STUDENT: View Notes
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

    const notes = await Notes.find({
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
 * PARENT: View Child Notes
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

    const notes = await Notes.find({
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
 * ADMIN: View All Notes
 * GET /notes/admin
 */
export const getAllNotesAdmin = async (req, res) => {
  try {
    console.log("🛠 Admin getAllNotes");

    const notes = await Notes.find()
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

    const note = await Notes.findById(id);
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

    /* 🔐 AUTH CHECK */
    if (
      role !== "admin" &&
      note.uploaded_by.toString() !== userId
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
      for (const filePath of note.files) {
        const fullPath = path.join(process.cwd(), filePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // add new files
      note.files = req.files.map(
        (f) => `/uploads/notes/${f.filename}`
      );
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