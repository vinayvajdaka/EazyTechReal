  import Quiz from "../models/quiz.js";
  import QuizQuestion from "../models/quizQuestion.js";
  import QuizAttempt from "../models/quizAttempt.js";
  import User from "../models/user.js";

  export const createQuiz = async (req, res) => {
    try {
      const { title, description, standard_id, subject_id } = req.body;

      if (!title || !standard_id || !subject_id) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields",
        });
      }

      // teacher validation
      if (req.user.role !== "teacher") {
        return res.status(403).json({ success: false });
      }

      const quiz = await Quiz.create({
        title,
        description,
        standard_id,
        subject_id,
        teacher_id: req.user.id,
      });

      res.json({ success: true, quiz });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  };




export const addQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { question_text, options, correct_option, marks } = req.body;

    console.log(req.body)

    // 1️⃣ Check quiz exists
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // 2️⃣ ❌ BLOCK if quiz already attempted
    const attemptsCount = await QuizAttempt.countDocuments({
      quiz_id: quizId,
    });

    if (attemptsCount > 0) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts. Cannot add new questions.",
      });
    }

    console.log("📥 Incoming data:", req.body);

    // 3️⃣ Create question
    const question = await QuizQuestion.create({
      quiz_id: quizId,
      question_text,
      options,
      correct_option,
      marks,
    });

    console.log("✅ Question saved:", question._id);

    // 4️⃣ Update total marks
    await Quiz.findByIdAndUpdate(
      quizId,
      { $inc: { total_marks: marks } },
      { new: true }
    );

    res.json({
      success: true,
      question,
    });
  } catch (err) {
    console.error("❌ Add Question Error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

  export const publishQuiz = async (req, res) => {
    try {
      
      const quiz = await Quiz.findById(req.params.quizId);

      if (!quiz) {
        return res.status(404).json({ success: false });
      }

      quiz.is_published = true;
      await quiz.save();

      res.json({ success: true, message: "Quiz published" });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  };

export const getStudentQuizzes = async (req, res) => {
  try {
    console.log("🧑 Student ID:", req.currentUser._id);
    console.log("🎓 Student standard_id:", req.currentUser.standard_id);

    if (!req.currentUser.standard_id) {
      return res.json({
        success: true,
        quizzes: [],
      });
    }

    const quizzes = await Quiz.find({
      standard_id: req.currentUser.standard_id,
      is_published: true,
    }).populate("subject_id", "name");

    console.log("📚 Quizzes found:", quizzes.length);

    res.json({ success: true, quizzes });
  } catch (err) {
    console.error("❌ Student quiz error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};



  export const getTeacherQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
  
      teacher_id: req.user.id,
      is_published: true,
    })
      .populate("standard_id", "name")
      .populate("subject_id", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, quizzes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getQuizQuestions = async (req, res) => {
  try {
    const questions = await QuizQuestion.find({
      quiz_id: req.params.quizId,
    }).sort({ createdAt: 1 });

    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



export const getQuizAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      quiz_id: req.params.quizId,
    })
      .populate("student_id", "first_name last_name")
      .sort({ createdAt: -1 });

    res.json({ success: true, attempts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAttemptDetailForTeacher = async (req, res) => {
  try {
    const { attemptId } = req.params;

    const attempt = await QuizAttempt.findById(attemptId)
      .populate(
        "answers.question_id",
        "question_text options correct_option marks"
      )
      .populate(
        "student_id",
        "first_name last_name"
      );

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Attempt not found",
      });
    }

    res.json({
      success: true,
      attempt,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getStudentAttemptDetail = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      quiz_id: req.params.quizId,
      student_id: req.currentUser.id, // ✅ FIXED
    })
      .populate(
        "answers.question_id",
        "question_text options correct_option marks"
      )
      .populate("student_id", "first_name last_name");

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "No attempt found",
      });
    }

    res.json({ success: true, attempt });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ADMIN – get all quizzes
export const getAllQuizzesForAdmin = async (req, res) => {
  try {
    console.log("reached")
    const quizzes = await Quiz.find()


    res.json({
      success: true,
      quizzes,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const hasAttempts = async (quizId) => {
  const count = await QuizAttempt.countDocuments({
    quiz_id: quizId,
  });
  console.log(count)
  return count > 0;
};

export const updateQuizQuestion = async (req, res) => {
  try {
    // 1️⃣ Get question first
    const question = await QuizQuestion.findById(req.params.questionId);

    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    // 2️⃣ BLOCK if quiz attempted
    if (await hasAttempts(question.quiz_id)) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts. Question cannot be updated.",
      });
    }

    // 3️⃣ Update question
    const updated = await QuizQuestion.findByIdAndUpdate(
      req.params.questionId,
      req.body,
      { new: true, runValidators: true }
    );

    // 4️⃣ Recalculate total marks
    const questions = await QuizQuestion.find({
      quiz_id: question.quiz_id,
    });

    const totalMarks = questions.reduce(
      (sum, q) => sum + q.marks,
      0
    );

    await Quiz.findByIdAndUpdate(question.quiz_id, {
      total_marks: totalMarks,
    });

    res.json({ success: true, question: updated });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteQuizQuestion = async (req, res) => {
  try {
    // 1️⃣ Get question
    const question = await QuizQuestion.findById(
      req.params.questionId
    );

    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    // 2️⃣ BLOCK if quiz attempted
    if (await hasAttempts(question.quiz_id)) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts. Question cannot be deleted.",
      });
    }

    // 3️⃣ Delete question
    await QuizQuestion.deleteOne({ _id: question._id });

    // 4️⃣ Recalculate total marks
    const questions = await QuizQuestion.find({
      quiz_id: question.quiz_id,
    });

    const totalMarks = questions.reduce(
      (sum, q) => sum + q.marks,
      0
    );

    await Quiz.findByIdAndUpdate(question.quiz_id, {
      total_marks: totalMarks,
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


export const updateQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { title, description } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // ❌ BLOCK IF ATTEMPTED
    if (await hasAttempts(quizId)) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts and cannot be updated",
      });
    }

    quiz.title = title ?? quiz.title;
    quiz.description = description ?? quiz.description;

    await quiz.save();

    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // ❌ BLOCK IF ATTEMPTED
    if (await hasAttempts(quizId)) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts and cannot be deleted",
      });
    }

    await Quiz.deleteOne({ _id: quizId });
    await QuizQuestion.deleteMany({ quiz_id: quizId });

    res.json({
      success: true,
      message: "Quiz deleted",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= GET QUIZ BY ID ================= */
export const getQuizById = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId)
      .populate("standard_id", "name")
      .populate("subject_id", "name");

    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getStudentQuizAttemptsMap = async (req, res) => {
  const attempts = await QuizAttempt.find({
    student_id: req.user.id,
  }).select("quiz_id");

  const attemptedQuizIds = attempts.map(a => a.quiz_id.toString());

  res.json({
    success: true,
    attemptedQuizIds,
  });
};


export const getChildQuizHistory = async (req, res) => {
  try {
    const { studentId } = req.params;

    console.log("👶 Child ID:", studentId);

    const parent = await User.findById(req.currentUser.id).select("children");

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: "Parent not found",
      });
    }

    // ✅ FIX: ObjectId comparison
    const ownsChild = parent.children.some(
      (id) => id.toString() === studentId
    );

    if (!ownsChild) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this child",
      });
    }

    const attempts = await QuizAttempt.find({
      student_id: studentId,
    })
      .populate({
        path: "quiz_id",
        select: "title",
        populate: [
          { path: "subject_id", select: "name" },
          { path: "standard_id", select: "name" },
        ],
      })
      .sort({ createdAt: -1 });

    console.log("📊 Attempts found:", attempts.length);

    res.json({
      success: true,
      attempts,
    });
  } catch (err) {
    console.error("❌ Parent quiz history error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


export const getChildQuizResultDetail = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId)
      .populate("quiz_id", "title")
      .populate(
        "answers.question_id",
        "question_text options correct_option marks"
      );

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Result not found",
      });
    }

    res.json({ success: true, attempt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};