// Express app configuration
import express from "express";
import cors from "cors";
import adminRoutes from "./routes/adminRoutes.js"

import authRoutes from "./routes/authRoutes.js"
import streamRoutes from"./routes/streamRoutes.js"
import standardRoutes from "./routes/standardRoutes.js"
import subjectRoutes  from "./routes/subjectRoutes.js"
import batchRoutes from "./routes/batchRoutes.js"
import  userProfileRoutes from "./routes/userProfileRoutes.js"
import timetableRoutes from './routes/timetableRoutes.js'
import inquiryRoutes from "./routes/inquiryRoutes.js"
import teacherRoutes from "./routes/teacherRoutes.js";
import notesRoutes from "./routes/notesRoutes.js"
import reportRoutes from "./routes/reportRoutes.js"
import inboxRoutes from "./routes/inboxRoutes.js"
import forgotPasswordRoutes from './routes/forgotPasswordRoutes.js'
import quizRoutes from "./routes/quizRoutes.js"
import leaderboardRoutes from "./routes/leaderboardRoutes.js"
import attendanceRoutes from "./routes/attendanceRoutes.js"
import feesRoutes from "./routes/feesRoutes.js"

import path from "path"


const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

 app.use(
  cors({
    origin: "http://localhost:5173", // frontend origin
    methods: ["GET", "POST", "PUT", "DELETE","PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

 
app.use("/api/admin", adminRoutes); 

app.use("/api/auth", authRoutes);

app.use("/api/streams", streamRoutes);

app.use("/api/standrad",standardRoutes)

app.use("/api/subjects",subjectRoutes)

app.use("/api/batch",batchRoutes)

app.use("/api/user",userProfileRoutes)

app.use("/api/timetables", timetableRoutes);

app.use("/api/inquiries", inquiryRoutes);

app.use("/api/teacher", teacherRoutes);

app.use("/api/notes", notesRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/inbox", inboxRoutes);

app.use("/api/forgot-password", forgotPasswordRoutes);

app.use("/api/quizzes", quizRoutes);

app.use("/api/leaderboard", leaderboardRoutes);

app.use("/api/attendance/",attendanceRoutes)

app.use("/api/fees",feesRoutes)








export default app;
