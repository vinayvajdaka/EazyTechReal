import ForgotPasswordRequest from "../models/forgotPasswordRequest.js";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import sendMail from "../utils/sendMail.js";

/* ================= CREATE REQUEST ================= */
export const createForgotPasswordRequest = async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({
        success: false,
        message: "Username and email are required",
      });
    }

    // ✅ identity check by username ONLY
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No user found with this username",
      });
    }

    // prevent duplicate pending request
    const exists = await ForgotPasswordRequest.findOne({
      user_id: user._id,
      status: "pending",
    });

    console.log("exists :",exists)

    if (exists) {
      return res.json({
        success: false,
        message: "You already have a pending password reset request",
      });
    }

    await ForgotPasswordRequest.create({
      user_id: user._id,
      email: email.toLowerCase().trim(), // contact email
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

/* ================= GET SINGLE REQUEST ================= */
export const getForgotRequestByIdAdmin = async (req, res) => {
  try {
    const request = await ForgotPasswordRequest.findById(req.params.id)
      .populate("user_id", "first_name last_name username email role");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.json({
      success: true,
      request,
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
  subject: "Your Password Has Been Reset",
  html: `
    <div style="font-family: Arial, Helvetica, sans-serif; line-height: 1.6; color: #111;">
      <p>Hello ${request.user_id.first_name},</p>

      <p>
        We’re writing to inform you that your password has been successfully
        reset by the administrator, as requested.
      </p>

      <p style="margin: 16px 0;">
        <strong>New Temporary Password:</strong><br/>
        <span style="font-size: 16px; background: #f3f4f6; padding: 6px 10px; border-radius: 4px; display: inline-block;">
          ${newPassword}
        </span>
      </p>

      <p>
        Please use this password to log in to your account.
        For security reasons, we strongly recommend changing your password
        immediately after logging in.
      </p>

      <p>
        If you did not request this password reset, please contact the
        administrator immediately.
      </p>

      <p style="margin-top: 24px;">
        Regards,<br/>
        <strong>EazyTech Administration</strong>
      </p>
    </div>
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