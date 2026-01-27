import User from "../models/user.js";
import bcrypt from "bcryptjs";


/**
 * GET SELF PROFILE
 * GET /api/users/me
 */
export const getMyProfile = async (req, res) => {
  try {
    
    const user = await User.findById(req.user.id)
      .select("-password -resetToken -resetTokenExpiry");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/**
 * UPDATE SELF PROFILE
 * PUT /api/users/me
 */
export const updateMyProfile = async (req, res) => {
  try {
    const allowedUpdates = [
      "first_name",
      "last_name",
      "email",
      "phone",
      "address",
      "pincode",
      "dob",
      "gender",
    ];

    const updates = {};

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // 👇 avatar from multer
    if (req.file) {
      updates.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select("-password -resetToken -resetTokenExpiry");

    res.json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};




export const changePassword = async (req, res) => {
  try {
    const userId = req.currentUser.id;
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: "Old password and new password are required",
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(userId).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    /* 🔐 CHECK OLD PASSWORD */
    const isMatch = await bcrypt.compare(
      old_password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    /* 🔐 HASH NEW PASSWORD */
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(new_password, salt);

    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (err) {
    console.error("❌ Change password error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};