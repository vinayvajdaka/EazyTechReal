import FeesStructure from "../models/FeesStructure.js";
import StudentFees from "../models/StudentFees.js";
import FeePayment from "../models/FeePayment.js";
import User from "../models/user.js";
import Razorpay from "razorpay";

/* ================= RAZORPAY INIT ================= */
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/* ================= ADMIN ================= */

/* Create / Update standard-wise fees */
export const createFeesStructure = async (req, res) => {
  try {
    const { standard_id, total_amount, due_date, note } = req.body;

    const fee = await FeesStructure.findOneAndUpdate(
      { standard_id },
      { total_amount, due_date, note },
      { upsert: true, new: true }
    );

    /* Create / update StudentFees for all students of this standard */
    const students = await User.find({
      role: "student",
      standard_id,
    });

    for (const s of students) {
      await StudentFees.findOneAndUpdate(
        { student_id: s._id, standard_id },
        {
          total_amount,
          status: "unpaid",
        },
        { upsert: true }
      );
    }

    res.json({ success: true, fee });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* Admin overview: who paid / who not */
export const getAdminFeesReport = async (req, res) => {
  try {
    const data = await StudentFees.find()
      .populate("student_id", "first_name last_name")
      .populate("standard_id", "name");

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

export const getFeesStructureById = async (req, res) => {
  try {
    const { id } = req.params;

    const fee = await FeesStructure.findById(id)
      .populate("standard_id", "name");

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fees structure not found",
      });
    }

    res.json({
      success: true,
      data: fee,
    });
  } catch (err) {
    console.error("Get fees structure by id error", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getStudentFeeDetailsAdmin = async (req, res) => {
  try {
    const { studentFeeId } = req.params;

    const studentFee = await StudentFees.findById(studentFeeId)
      .populate("student_id", "first_name last_name")
      .populate("standard_id", "name");

    if (!studentFee) {
      return res.status(404).json({
        success: false,
        message: "Student fee record not found",
      });
    }

    res.json({
      success: true,
      data: {
        student_name: `${studentFee.student_id.first_name} ${studentFee.student_id.last_name}`,
        standard: studentFee.standard_id.name,
        total_amount: studentFee.total_amount,
        paid_amount: studentFee.paid_amount,
        pending_amount:
          studentFee.total_amount - studentFee.paid_amount,
        status: studentFee.status,
        createdAt: studentFee.createdAt,
      },
    });
  } catch (err) {
    console.error("Student fee details error", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const updateFeesStructure = async (req, res) => {
  try {
    const { id } = req.params;
    const { standard_id, total_amount, due_date, note } = req.body;

    /* 1️⃣ Find existing FeesStructure */
    const existing = await FeesStructure.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Fees structure not found",
      });
    }

    const targetStandardId = existing.standard_id;

    /* 2️⃣ Prevent duplicate standard */
    if (standard_id && String(standard_id) !== String(targetStandardId)) {
      const duplicate = await FeesStructure.findOne({
        standard_id,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: "Fees structure already exists for this standard",
        });
      }
    }

    /* 3️⃣ FIND ALL StudentFees FOR THIS STANDARD */
    const studentFees = await StudentFees.find({
      standard_id: targetStandardId,
    });

    const studentFeeIds = studentFees.map((sf) => sf._id);

    /* 4️⃣ DELETE ALL FEE PAYMENTS 🔥 */
    await FeePayment.deleteMany({
      student_fee_id: { $in: studentFeeIds },
    });

    /* 5️⃣ DELETE ALL STUDENT FEES 🔥 */
    await StudentFees.deleteMany({
      standard_id: targetStandardId,
    });

    /* 6️⃣ UPDATE FeesStructure */
    if (standard_id) existing.standard_id = standard_id;
    if (total_amount !== undefined)
      existing.total_amount = total_amount;
    if (due_date !== undefined) existing.due_date = due_date;
    if (note !== undefined) existing.note = note;

    await existing.save();

    /* 7️⃣ RE-CREATE StudentFees (LIKE CREATE) */
    const students = await User.find({
      role: "student",
      standard_id: existing.standard_id,
    });

    for (const s of students) {
      await StudentFees.create({
        student_id: s._id,
        standard_id: existing.standard_id,
        total_amount: existing.total_amount,
        paid_amount: 0,
        status: "unpaid",
      });
    }

    res.json({
      success: true,
      message:
        "Fees structure updated and all previous payments reset successfully",
      data: existing,
    });
  } catch (err) {
    console.error("Update fees structure error", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const getFeesStructureStudents = async (req, res) => {
  try {
    const { id } = req.params; // feesStructureId

    // 1️⃣ Get fees structure
    const feeStructure = await FeesStructure.findById(id);

    if (!feeStructure) {
      return res.status(404).json({
        success: false,
        message: "Fees structure not found",
      });
    }

    // 2️⃣ Get all student fees for this standard
    const studentFees = await StudentFees.find({
      standard_id: feeStructure.standard_id,
    })
      .populate("student_id", "first_name last_name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      standard_id: feeStructure.standard_id,
      total_amount: feeStructure.total_amount,
      students: studentFees,
    });
  } catch (err) {
    console.error("Fees structure students error", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getAdminFeesStructure = async (req, res) => {
  try {
    const fees = await FeesStructure.find()
      .populate("standard_id", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: fees,
    });
  } catch (err) {
    console.error("Fees structure error", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch fees structure",
    });
  }
};

/* Admin add offline payment */
export const addOfflinePayment = async (req, res) => {
  try {
    const { student_fee_id, amount, method } = req.body;

    const fee = await StudentFees.findById(student_fee_id);
    if (!fee) return res.status(404).json({ success: false });

    await FeePayment.create({
      student_fee_id,
      student_id: fee.student_id,
      amount,
      mode: "offline",
      method,
      status: "success",
      added_by: req.currentUser._id,
    });

    fee.paid_amount += amount;
    fee.status =
      fee.paid_amount >= fee.total_amount ? "paid" : "partial";
    fee.last_updated_by = req.currentUser._id;
    await fee.save();

    res.json({ success: true, message: "Offline payment added" });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

/* Admin manually update fee status */
export const updateFeeStatusManually = async (req, res) => {
  try {
    const { student_fee_id, status } = req.body;

    const fee = await StudentFees.findById(student_fee_id);
    if (!fee) return res.status(404).json({ success: false });

    fee.status = status;
    fee.last_updated_by = req.currentUser._id;
    await fee.save();

    res.json({ success: true, message: "Fee status updated" });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

/* ================= PARENT ================= */

/* Get child fees */
export const getStudentFees = async (req, res) => {
  try {
    const { studentId } = req.params;

    const fee = await StudentFees.findOne({
      student_id: studentId,
    }).populate("standard_id", "name");

    res.json({ success: true, fee });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

/* ================= ONLINE PAYMENT ================= */

/* Create Razorpay order */
export const createRazorpayOrder = async (req, res) => {
  try {
    const { student_fee_id, amount } = req.body;

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
    });

    await FeePayment.create({
      student_fee_id,
      student_id: req.currentUser._id,
      amount,
      mode: "online",
      status: "pending",
      razorpay_order_id: order.id,
    });

    res.json({ success: true, order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* Verify Razorpay payment */
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id } = req.body;

    const payment = await FeePayment.findOne({
      razorpay_order_id,
    });

    if (!payment)
      return res.status(404).json({ success: false });

    payment.status = "success";
    payment.razorpay_payment_id = razorpay_payment_id;
    await payment.save();

    const fee = await StudentFees.findById(payment.student_fee_id);

    fee.paid_amount += payment.amount;
    fee.status =
      fee.paid_amount >= fee.total_amount ? "paid" : "partial";
    await fee.save();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};