import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppContext from "../../../context/Appcontext";
import "./quizzes.css";

const AdminQuizAttemptDetail = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const { getAttemptDetailAdmin } = useContext(AppContext);

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttempt();
  }, []);

  const loadAttempt = async () => {
    setLoading(true);

    const res = await getAttemptDetailAdmin(attemptId);

    if (res?.success) {
      setAttempt(res.attempt);
    }

    setLoading(false);
  };

  if (loading) return <p className="muted">Loading attempt...</p>;
  if (!attempt) return <p className="muted">Attempt not found</p>;

  return (
    <div className="quiz-page">
      {/* BACK */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* HEADER */}
      <div className="detail-card">
        <h2>{attempt.quiz_id?.title}</h2>

        <p className="meta">
          Student: {attempt.student_id?.first_name}{" "}
          {attempt.student_id?.last_name}
        </p>

        <div className="detail-grid">
          <div>
            Score:{" "}
            <span className="score">
              {attempt.total_score}
            </span>
          </div>
          <div>{attempt.percentage}%</div>
        </div>
      </div>

      {/* QUESTIONS */}
      <h3>Answers</h3>

     {attempt.answers.map((ans, index) => {
  const q = ans.question_id;

  return (
    <div key={ans._id} className="question-card">
      <strong>
        Q{index + 1}. {q.question_text}
      </strong>

      {Object.entries(q.options).map(([key, value]) => {
        const isCorrect = key === q.correct_option;
        const isSelected = key === ans.selected_option;

        let className = "option";
        if (isCorrect) className += " correct";
        else if (isSelected && !isCorrect) className += " wrong";

        return (
          <div key={key} className={className}>
            {key}. {value}
            {isCorrect && " ✓"}
            {isSelected && !isCorrect && " ✕"}
          </div>
        );
      })}

      <p className="meta">
        Marks: {ans.marks_awarded} / {q.marks}
      </p>
    </div>
  );
})}
    </div>
  );
};

export default AdminQuizAttemptDetail;