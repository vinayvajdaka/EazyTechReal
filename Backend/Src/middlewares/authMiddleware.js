import jwt from "jsonwebtoken";
import User from "../models/user.js";

/**
 * authMiddleware
 * - verifies token
 * - attaches req.user = { id, role }
 * - attaches req.currentUser = full user document
 */
export const authMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization; 

    console.log(header)

    if (!header || !header.startsWith("Bearer")) {
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    const token = header.split(" ")[1];

    // VERIFY TOKEN
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach ID + role payload
    req.user = { id: decoded.id, role: decoded.role };

    // Fetch full user record without password
    const currentUser = await User.findById(decoded.id).select("-password");
    if (!currentUser) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    req.currentUser = currentUser;

    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};



/**
 * roleGuard("admin", "teacher")
 * Only users with allowed roles can access the route.
 */
export const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {

    // role is attached earlier in authMiddleware
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: "Forbidden: No user role found" });
    }

    // Check if the user's role is included in the allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }

    next();
  };
};

