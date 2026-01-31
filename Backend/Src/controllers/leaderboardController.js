// controllers/leaderboardController.js
import User from "../models/user.js";

// controllers/leaderboardController.js
export const getLeaderboard = async (req, res) => {
  try {
    const currentUser = req.currentUser;
    let allowedStandards = [];
    let targetStudentId = null;

    if (currentUser.role === "student") {
      allowedStandards = [currentUser.standard_id];
      targetStudentId = currentUser._id;
    }

    else if (currentUser.role === "parent") {
      const childId = req.query.child_id || currentUser.children[0];
      const child = await User.findById(childId);

      if (!child) {
        return res.status(404).json({ success: false });
      }

      allowedStandards = [child.standard_id];
      targetStudentId = child._id;
    }

    else if (currentUser.role === "teacher") {
      allowedStandards = currentUser.assigned_standards || [];
    }

    else if (currentUser.role === "admin") {
      if (req.query.standard_id) {
        allowedStandards = [req.query.standard_id];
      }
    }

    const students = await User.find({
      role: "student",
      status: "active",
      standard_id: { $in: allowedStandards },
    })
      .select("first_name last_name avatar points")
      .sort({ points: -1 });

    let myRank = null;

    const ranked = students.map((s, index) => {
      if (String(s._id) === String(targetStudentId)) {
        myRank = {
          rank: index + 1,
          points: s.points,
        };
      }

      return {
        _id: s._id,
        name: `${s.first_name} ${s.last_name}`,
        avatar: s.avatar,
        points: s.points,
        rank: index + 1,
      };
    });

    res.json({
      success: true,
      top3: ranked.slice(0, 3),
      rest: ranked.slice(3),
      myRank,
    });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};