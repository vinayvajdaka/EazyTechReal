  import Quiz from "../models/quiz.js";
  import QuizQuestion from "../models/quizQuestion.js";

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
    const quizzes = await Quiz.find({
      standard_id: req.user.standard_id,
      is_published: true,
    }).populate("subject_id", "name");

    res.json({ success: true, quizzes });
  };


