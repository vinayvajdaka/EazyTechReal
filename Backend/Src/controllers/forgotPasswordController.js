import ForgotPasswordRequest from "../models/forgotPasswordRequest.js";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import sendMail from "../utils/sendMail.js";

/* ================= CREATE REQUEST ================= */
export const createForgotPasswordRequest = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email)
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });

    const user = await User.findOne({ email });

    if (!user)
      return res.status(404).json({
        success: false,
        message: "No user found with this email",
      });

    // prevent duplicate pending request
    const exists = await ForgotPasswordRequest.findOne({
      user_id: user._id,
      status: "pending",
    });

    if (exists)
      return res.json({
        success: true,
        message: "Request already sent",
      });

    await ForgotPasswordRequest.create({
      user_id: user._id,
      email: user.email,
      role: user.role,
    });

    res.json({
      success: true,
      message: "Password reset request sent to admin",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getAllForgotRequestsAdmin = async (req, res) => {
  try {
    const requests = await ForgotPasswordRequest.find()
      .populate("user_id", "first_name last_name username")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


export const resolveForgotPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword)
      return res.status(400).json({
        success: false,
        message: "New password required",
      });

    const request = await ForgotPasswordRequest.findById(id)
      .populate("user_id");

    if (!request)
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });

    // hash new password
    const hashed = await bcrypt.hash(newPassword, 10);

    request.user_id.password = hashed;
    await request.user_id.save();

    // send email
    await sendMail({
      to: request.email,
      subject: "Your new password",
      html: `
        <p>Hello ${request.user_id.first_name},</p>
        <p>Your password has been reset by admin.</p>
        <p><b>New Password:</b> ${newPassword}</p>
        <p>Please login and change it after login.</p>
      `,
    });

    request.status = "resolved";
    request.resolved_at = new Date();
    await request.save();

    res.json({
      success: true,
      message: "Password reset & email sent",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};