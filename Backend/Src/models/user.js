import mongoose from "mongoose";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    // ===============================
    // COMMON FIELDS
    // ===============================
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    email: {
      type: String,
      default: null,
      lowercase: true,
    },

    first_name: {
      type: String,
      trim: true,
      default: null,
    },

    last_name: {
      type: String,
      trim: true,
      default: null,
    },

    dob: { type: Date, default: null },

    gender: {
      type: String,
      enum: ["M", "F", "O"],
      default: null,
    },

    phone: { type: String, default: null },
    address: { type: String, default: null },
    pincode: { type: Number, default: null },

    avatar: { type: String, default: null },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // ===============================
    // ROLE
    // ===============================
    role: {
      type: String,
      enum: ["admin", "teacher", "student", "parent"],
      required: true,
    },

    // ===============================
    // STUDENT-ONLY FIELDS
    // ===============================
    standard_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Standard",
      default: undefined, // student only
    },

    batch_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      default: undefined,
    },

    points: {
      type: Number,
      default: undefined,
    },

    // ===============================
    // TEACHER-ONLY FIELDS
    // ===============================
    assigned_standards: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Standard",
        }
      ],
      default: undefined,
    },

    assigned_subjects: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Subject",
        }
      ],
      default: undefined,
    },

    qualification: {
      type: String,
      default: undefined,
    },

    experience: {
      type: Number,
      default: undefined,
    },

    date_of_joining: {
      type: Date,
      default: undefined,
    },

    salary: {
      type: Number,
      default: undefined,
    },

    // ===============================
    // PARENT-ONLY FIELDS
    // ===============================
    children: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        }
      ],
      default: undefined,
    },

    // ===============================
    // PASSWORD RESET TOKEN
    // ===============================
    resetToken: { type: String, default: null },
    resetTokenExpiry: { type: Date, default: null },
  },
  { timestamps: true }
);

// ===============================
// RESET TOKEN METHOD
// ===============================
userSchema.methods.createPasswordResetToken = function () {
  const raw = crypto.randomBytes(32).toString("hex");
  this.resetToken = crypto.createHash("sha256").update(raw).digest("hex");
  this.resetTokenExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
  return raw;
};

export default mongoose.model("User", userSchema);
