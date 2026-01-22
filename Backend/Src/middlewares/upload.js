import multer from "multer";
import path from "path";
import fs from "fs";

/* ================= AVATAR UPLOAD (KEEP AS IS) ================= */
const avatarDir = path.join(process.cwd(), "uploads/avatars");
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.user.id}-${Date.now()}${ext}`);
  },
});

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: (req, file, cb) => {
    file.mimetype.startsWith("image/")
      ? cb(null, true)
      : cb(new Error("Only images allowed"));
  },
  limits: { fileSize: 2 * 1024 * 1024 },
});

/* ================= NOTES UPLOAD (NEW) ================= */
const notesDir = path.join(process.cwd(), "uploads/notes");
if (!fs.existsSync(notesDir)) {
  fs.mkdirSync(notesDir, { recursive: true });
}

const notesStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, notesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `note-${req.user.id}-${Date.now()}${ext}`);
  },
});

export const uploadNotesFiles = multer({
  storage: notesStorage,
  fileFilter: (req, file, cb) => {
    const allowed =
      file.mimetype.startsWith("image/") ||
      file.mimetype === "application/pdf";

    allowed
      ? cb(null, true)
      : cb(new Error("Only images & PDF allowed"));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
}).array("files", 5);