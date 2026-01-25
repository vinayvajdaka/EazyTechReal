import QuizAttempt from "../models/quizAttempt.js";
import QuizQuestion from "../models/quizQuestion.js";
import Quiz from "../models/quiz.js";
import User from "../models/user.js";

export const submitQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { answers } = req.body;
    const studentId = req.user.id;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers are required",
      });
    }

    /* ================= FETCH QUIZ ================= */
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    /* ================= FETCH QUESTIONS ================= */
    const questions = await QuizQuestion.find({ quiz_id: quizId });

    let totalMarks = 0;        // total possible marks
    let obtainedMarks = 0;     // marks scored
    let pointsEarned = 0;      // 🔥 GAMIFICATION POINTS (SAME AS MARKS)

    const evaluatedAnswers = answers
      .map((ans) => {
        const question = questions.find(
          (q) => q._id.toString() === ans.question_id
        );

        if (!question) return null;

        const isCorrect =
          question.correct_option === ans.selected_option;

        totalMarks += question.marks;

        if (isCorrect) {
          obtainedMarks += question.marks;
          pointsEarned += question.marks; // ✅ POINTS = MARKS
        }

        return {
          question_id: question._id,
          selected_option: ans.selected_option,
          is_correct: isCorrect,
          marks_awarded: isCorrect ? question.marks : 0,
        };
      })
      .filter(Boolean);

    const percentage =
      totalMarks === 0 ? 0 : (obtainedMarks / totalMarks) * 100;

    /* ================= SAVE ATTEMPT ================= */
    await QuizAttempt.create({
      quiz_id: quizId,
      student_id: studentId,
      answers: evaluatedAnswers,
      total_score: obtainedMarks,
      percentage,
    });

    /* ================= ADD POINTS TO USER ================= */
    await User.findByIdAndUpdate(studentId, {
      $inc: { points: pointsEarned },
    });

    /* ================= RESPONSE ================= */
    res.json({
      success: true,
      message: "Quiz submitted successfully",
      result: {
        score: obtainedMarks,
        totalMarks,
        percentage,
        pointsEarned, // 🔥 REAL POINTS
      },
    });
  } catch (err) {
    console.error("❌ submitQuiz error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};