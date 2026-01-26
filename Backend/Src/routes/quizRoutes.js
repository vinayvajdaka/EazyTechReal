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
    getChildQuizResultDetail

  } from "../controllers/quizController.js";

  import { submitQuiz } from "../controllers/submitQuizController.js";



  const router = express.Router();

  /* TEACHER */
  router.post("/", authMiddleware, roleGuard("teacher"), createQuiz);
  router.post("/:quizId/question", authMiddleware, roleGuard("teacher"), addQuestion);
  router.put("/:id/publish", authMiddleware, roleGuard("teacher"), publishQuiz);

  /* STUDENT */
  router.get("/student", authMiddleware, roleGuard("student"), getStudentQuizzes);
  router.post("/:quizId/attempt", authMiddleware, roleGuard("student"), submitQuiz);

  // teacher
router.get("/teacher/quizzes",authMiddleware, getTeacherQuizzes);

// quiz
    router.get("/:quizId/questions", getQuizQuestions);
router.get("/:quizId/attempts", getQuizAttempts);
router.get("/attempts/:attemptId", getAttemptDetailForTeacher);
router.get(
  "/:quizId/attempts/self",
  authMiddleware,
  getStudentAttemptDetail
);

router.get(
  "/student/attempted",
  authMiddleware,
  roleGuard("student"),
  getStudentQuizAttemptsMap
);

router.put("/questions/:questionId", updateQuizQuestion);
router.delete("/questions/:questionId", deleteQuizQuestion);

router.put("/:quizId", updateQuiz);
router.delete("/:quizId", deleteQuiz);

router.get("/:quizId", getQuizById);


router.get("/parent/:studentId",authMiddleware,roleGuard("parent"),getChildQuizHistory)
router.get("/parent/attempt/:attemptId",authMiddleware,roleGuard("parent"),getChildQuizResultDetail)



  export default router;