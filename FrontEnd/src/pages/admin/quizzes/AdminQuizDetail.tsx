import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppContext from "../../../context/Appcontext";
import "./quizzes.css";

const AdminQuizDetail = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { getQuizByIdAdmin, getQuizAttemptsAdmin } = useContext(AppContext);

  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const quizRes = await getQuizByIdAdmin(quizId);
    const attRes = await getQuizAttemptsAdmin(quizId);

    if (quizRes.success) setQuiz(quizRes.quiz);
    if (attRes.success) setAttempts(attRes.attempts);

    setLoading(false);
  };

  if (loading) return <p className="muted">Loading quiz...</p>;
  if (!quiz) return <p className="muted">Quiz not found</p>;

  return (
    <div className="quiz-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="detail-card">
        <h2>{quiz.title}</h2>
        <p className="meta">
          {quiz.standard_id?.name} • {quiz.subject_id?.name}
        </p>

        <div className="detail-grid">
          <div>Total Marks: {quiz.total_marks}</div>
          <div>Status: {quiz.is_published ? "Published" : "Draft"}</div>
        </div>
      </div>

      <h3>Student Attempts</h3>

      {attempts.length === 0 ? (
        <p className="muted">No attempts yet</p>
      ) : (
        attempts.map((a) => (
          <div
            key={a._id}
            className="attempt-card"
            onClick={() =>
              navigate(`/admin/academics/quizzes/attempt/${a._id}`)
            }
          >
            <strong>
              {a.student_id?.first_name} {a.student_id?.last_name}
            </strong>
            <p className="meta">
              Score: <span className="score">{a.total_score}</span> •{" "}
              {a.percentage}%
            </p>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminQuizDetail;