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
router.get("/quizzes/:quizId/questions", getQuizQuestions);
router.get("/quizzes/:quizId/attempts", getQuizAttempts);
router.get(
  "/quizzes/:quizId/attempts/:studentId",
  getStudentAttemptDetail
);

  export default router;