import User from "../models/user.js";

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
