import User from "../models/user.js";
import bcrypt from "bcryptjs";

/**
 * ADMIN - CREATE USER (Student / Teacher / Parent / Admin)
 */
export const createUser = async (req, res) => {
  try {
    const {
      username,
      password,
      role,
      email,
      first_name,
      last_name,
      dob,
      gender,
      address,
      pincode,
      phone,
      // Student fields
      standard_id,
      batch_id,
      // Teacher fields
      assigned_standards,
      assigned_subjects,
      experience,
      date_of_joining,
      salary,
      qualification,
    } = req.body;

    // Check required fields
    if (!username || !password || !role) {
      return res.status(400).json({
        message: "username, password & role are required",
      });
    }

    // Username must be unique
    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "Username already taken" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Prepare new user object
    const newUser = new User({
      username,
      password: hashed,
      role,
      email,
      first_name,
      last_name,
      dob,
      gender,
      address,
      pincode,
      phone,
    });

    // SPECIAL FIELDS BY ROLE

    if (role === "student") {
      newUser.standard_id = standard_id;
      newUser.batch_id = batch_id;
      newUser.points = 0;
    }

    if (role === "teacher") {
      newUser.assigned_standards = assigned_standards || [];
      newUser.assigned_subjects = assigned_subjects || [];
      newUser.experience = experience;
      newUser.date_of_joining = date_of_joining;
      newUser.salary = salary;
      newUser.qualification = qualification;
    }

    if (role === "parent") {
  newUser.children = req.body.children || [];
}


    // SAVE USER
    await newUser.save();

    return res.status(201).json({
      message: `${role} created successfully`,
      user: newUser,
    });

  } catch (err) {
    console.log(err)
    return res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};


//Get All Users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.status(200).json({
      message: "Users fetched successfully",
      users
    });
 
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get Users By Id
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ user });

  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

/// Update User (SECURE VERSION USING req.currentUser)
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const currentUser = req.currentUser; // from auth middleware

    // Only ADMIN can update anyone. Others can update only themselves.
    if (currentUser.role !== "admin" && currentUser._id.toString() !== id) {
      return res.status(403).json({
        message: "You are not allowed to update this user"
      });
    }

    const updates = req.body;

    // 🚫 Sensitive fields blocked ONLY for non-admin users
    if (currentUser.role !== "admin") {
      delete updates.password;
      delete updates.role;
      delete updates.salary;
      delete updates.children;
      delete updates.standard_id;
      delete updates.stream_id;
      delete updates.points;
    }

    // If admin is updating password → hash it
if (currentUser.role === "admin" && updates.password) {
  const salt = await bcrypt.genSalt(10);
  updates.password = await bcrypt.hash(updates.password, salt);
}


    const updatedUser = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (err) {
    return res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};

//Delete Users 

// TOGGLE USER STATUS (ACTIVATE / DEACTIVATE)
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // "active" or "inactive"

    if (!status || !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "Valid status ('active' or 'inactive') is required",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: `User ${status === "active" ? "activated" : "deactivated"} successfully`,
      user,
    });

  } catch (err) {
    return res.status(500).json({
      message: "Server error",
      error: err.message,
    });
  }
};




