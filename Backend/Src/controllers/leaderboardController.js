// controllers/leaderboardController.js
import User from "../models/user.js";

export const getLeaderboard = async (req, res) => {
  try {
    const currentUser = req.currentUser;

    let allowedStandards = [];

    /* ================= ROLE LOGIC ================= */

    // STUDENT → own standard only
    if (currentUser.role === "student") {
      allowedStandards = [currentUser.standard_id];
    }

    // PARENT → child’s standard
    else if (currentUser.role === "parent") {
      const child = await User.findById(currentUser.children[0]);
      if (!child)
        return res.status(404).json({
          success: false,
          message: "Child not found",
        });

      allowedStandards = [child.standard_id];
    }

    // TEACHER → assigned standards
    else if (currentUser.role === "teacher") {
      allowedStandards = currentUser.assigned_standards || [];
    }

    // ADMIN → all or selected standard
    else if (currentUser.role === "admin") {
      if (req.query.standard_id) {
        allowedStandards = [req.query.standard_id];
      }
    }

    if (!allowedStandards.length) {
      return res.json({
        success: true,
        top3: [],
        rest: [],
        myRank: null,
      });
    }

    /* ================= FETCH STUDENTS ================= */

    const students = await User.find({
      role: "student",
      status: "active",
      standard_id: { $in: allowedStandards },
    })
      .select("first_name last_name avatar points standard_id")
      .sort({ points: -1 });

    /* ================= BUILD RANKING ================= */

    let myRank = null;

    const ranked = students.map((s, index) => {
      if (String(s._id) === String(currentUser._id)) {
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

    /* ================= SPLIT TOP 3 ================= */

    const top3 = ranked.slice(0, 3);
    const rest = ranked.slice(3); // rank 4+

    res.json({
      success: true,
      top3,
      rest,
      myRank,
    });
  } catch (err) {
    console.error("Leaderboard Error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};