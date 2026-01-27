  import express from "express";
  import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";
  import {
    createQuiz,
    addQuestion,
    publishQuiz,
    getStudentQuizzes,
    getTeacherQuizzes,
    getQuizQuestions,
    getQuizAttempts,
    getStudentAttemptDetail,
    updateQuizQuestion,
    deleteQuizQuestion,
    updateQuiz,
    deleteQuiz,
    getQuizById,
    getStudentQuizAttemptsMap,
    getAttemptDetailForTeacher,
    getChildQuizHistory,
    getChildQuizResultDetail,
    getAllQuizzesForAdmin

  } from "../controllers/quizController.js";

  import { submitQuiz } from "../controllers/submitQuizController.js";



  const router = express.Router();

  /* TEACHER */
  /* ================= ADMIN ================= */
router.get(
  "/admin",
  authMiddleware,
  roleGuard("admin"),
  getAllQuizzesForAdmin
);

/* ================= PARENT ================= */
router.get(
  "/parent/:studentId",
  authMiddleware,
  roleGuard("parent"),
  getChildQuizHistory
);

router.get(
  "/parent/attempt/:attemptId",
  authMiddleware,
  roleGuard("parent"),
  getChildQuizResultDetail
);

/* ================= STUDENT ================= */

router.get(
  "/student/",authMiddleware,getStudentQuizzes
)

router.post("/:quizId/attempt/",authMiddleware,submitQuiz)
router.get(
  "/student/attempted",
  authMiddleware,
  roleGuard("student"),
  getStudentQuizAttemptsMap
);

router.get(
  "/:quizId/attempts/self",
  authMiddleware,
  getStudentAttemptDetail
);

/* ================= TEACHER / QUIZ ================= */
router.post('/',authMiddleware,createQuiz)
router.get("/teacher/quizzes", authMiddleware, getTeacherQuizzes);
router.post("/add-que/:quizId", authMiddleware, addQuestion);
router.put("/publish/:quizId", authMiddleware, publishQuiz);


router.get("/:quizId/questions", getQuizQuestions);
router.get("/:quizId/attempts", getQuizAttempts);
router.get("/attempts/:attemptId", getAttemptDetailForTeacher);

/* ================= MUTATIONS ================= */
router.put("/questions/:questionId", updateQuizQuestion);
router.delete("/questions/:questionId", deleteQuizQuestion);
router.put("/:quizId", updateQuiz);
router.delete("/:quizId", deleteQuiz);

/* ================= ⚠️ LAST ================= */
router.get("/:quizId", getQuizById);



  export default router;