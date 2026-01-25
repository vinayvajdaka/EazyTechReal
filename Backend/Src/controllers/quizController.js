  import Quiz from "../models/quiz.js";
  import QuizQuestion from "../models/quizQuestion.js";
  import QuizAttempt from "../models/quizAttempt.js";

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

      console.log("📥 Incoming data:", req.body);

      const question = await QuizQuestion.create({
        quiz_id: quizId,
        question_text,
        options,
        correct_option,
        marks,
      });

      console.log("✅ Question saved:", question._id);

      // update total marks in quiz
      await Quiz.findByIdAndUpdate(
        quizId,
        { $inc: { total_marks: marks } },
        { new: true }
      );

      res.json({ success: true, question });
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
      const quiz = await Quiz.findById(req.params.id);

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
      .populate("student_id", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, attempts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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
      .populate("student_id", "name email");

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

export const updateQuizQuestion = async (req, res) => {
  try {
    const updated = await QuizQuestion.findByIdAndUpdate(
      req.params.questionId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    // 🔥 RECALCULATE TOTAL MARKS
    const questions = await QuizQuestion.find({
      quiz_id: updated.quiz_id,
    });

    const totalMarks = questions.reduce(
      (sum, q) => sum + q.marks,
      0
    );

    await Quiz.findByIdAndUpdate(updated.quiz_id, {
      total_marks: totalMarks,
    });

    res.json({ success: true, question: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteQuizQuestion = async (req, res) => {
  try {
    const deleted = await QuizQuestion.findByIdAndDelete(
      req.params.questionId
    );

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Question not found" });
    }

    // 🔥 RECALCULATE TOTAL MARKS
    const questions = await QuizQuestion.find({
      quiz_id: deleted.quiz_id,
    });

    const totalMarks = questions.reduce(
      (sum, q) => sum + q.marks,
      0
    );

    await Quiz.findByIdAndUpdate(deleted.quiz_id, {
      total_marks: totalMarks,
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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

    // ✅ Allow edit even if attempted
    quiz.title = title ?? quiz.title;
    quiz.description = description ?? quiz.description;

    await quiz.save();

    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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

    const attemptsCount = await QuizAttempt.countDocuments({
      quiz_id: quizId,
    });

    // ❌ Block delete if attempted
    if (attemptsCount > 0) {
      return res.status(403).json({
        success: false,
        message:
          "Quiz has student attempts and cannot be deleted",
      });
    }

    // ✅ Safe delete
    await Quiz.deleteOne({ _id: quizId });
    await QuizQuestion.deleteMany({ quiz_id: quizId });

    res.json({ success: true, message: "Quiz deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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