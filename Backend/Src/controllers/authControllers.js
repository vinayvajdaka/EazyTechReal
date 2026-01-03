import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log("recahed")
   

    // Validate request body
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required"
      });
    }

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid username"   
      });
    }

    // Check account status
    if (user.status === "inactive") {
      return res.status(400).json({
        success: false,
        message: "User account is deactivated"
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password"
      });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

  

    // Successful login
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      role:user.role
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};




//admin Login

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
   

    // Validate request body
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required"
      });
    }

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid username"   
      });
    }

    if(user.role !== "admin"){
      return res.status(400).json({
        success: false,
        message: "Acess Denied !"
      });
    }
    // Check account status
    if (user.status === "inactive") {
      return res.status(400).json({
        success: false,
        message: "User account is deactivated"
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password"
      });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

  

    // Successful login
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};


//Verify Admin

export  const verifyAdmin= async(req,res)=>{
  return res.status(200).json({
      success: true,
    });
}