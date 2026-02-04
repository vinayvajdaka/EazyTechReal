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