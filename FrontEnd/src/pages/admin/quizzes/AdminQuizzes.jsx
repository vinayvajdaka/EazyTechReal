import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "./quizzes.css";

const AdminQuizzes = () => {
  const navigate = useNavigate();

  const {
    getAllQuizzesForAdmin,
    getStandards,
    getSubjects,
    getAllUsers,
  } = useContext(AppContext);

  const [quizzes, setQuizzes] = useState([]);
  const [standards, setStandards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  /* FILTER STATES */
  const [standardFilter, setStandardFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  /* ================= FETCH ================= */
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const quizRes = await getAllQuizzesForAdmin();
    const stdRes = await getStandards();
    const subRes = await getSubjects();
    const userRes = await getAllUsers();

    if (quizRes?.success) setQuizzes(quizRes.quizzes);
    else toast.error("Failed to load quizzes");

    if (stdRes?.success) setStandards(stdRes.standards);
    if (subRes?.success) setSubjects(subRes.subjects);
    if (userRes?.success) setUsers(userRes.users);

    setLoading(false);
  };

  /* ================= MAPS ================= */

  const standardMap = useMemo(() => {
    const map = {};
    standards.forEach((s) => (map[s._id] = s.name));
    return map;
  }, [standards]);

  const subjectMap = useMemo(() => {
    const map = {};
    subjects.forEach((s) => (map[s._id] = s.name));
    return map;
  }, [subjects]);

  const teacherMap = useMemo(() => {
    const map = {};
    users
      .filter((u) => u.role === "teacher")
      .forEach(
        (t) => (map[t._id] = `${t.first_name} ${t.last_name}`)
      );
    return map;
  }, [users]);

  /* ================= STANDARDS FROM QUIZZES ================= */
  const quizStandards = useMemo(() => {
    const set = new Set();
    quizzes.forEach((q) => q.standard_id && set.add(q.standard_id));
    return standards.filter((s) => set.has(s._id));
  }, [quizzes, standards]);

  /* ================= SUBJECTS BY STANDARD (LIKE NOTES) ================= */
  const quizSubjects = useMemo(() => {
    if (standardFilter === "all") return [];

    const set = new Set();
    quizzes.forEach((q) => {
      if (q.standard_id === standardFilter && q.subject_id) {
        set.add(q.subject_id);
      }
    });

    return subjects.filter((s) => set.has(s._id));
  }, [standardFilter, quizzes, subjects]);

  /* ================= FILTERED QUIZZES ================= */
  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      if (
        standardFilter !== "all" &&
        q.standard_id !== standardFilter
      )
        return false;

      if (
        subjectFilter !== "all" &&
        q.subject_id !== subjectFilter
      )
        return false;

      return true;
    });
  }, [quizzes, standardFilter, subjectFilter]);

  return (
    <div className="quiz-page">
      <h2 className="page-title">All Quizzes</h2>

      {/* FILTERS */}
      <div className="filters">
        {/* STANDARD */}
        <select
          value={standardFilter}
          onChange={(e) => {
            setStandardFilter(e.target.value);
            setSubjectFilter("all");
          }}
        >
          <option value="all">All Standards</option>
          {quizStandards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* SUBJECT */}
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          disabled={standardFilter === "all"}
        >
          <option value="all">All Subjects</option>
          {quizSubjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* LIST */}
      {loading ? (
        <p className="muted">Loading quizzes...</p>
      ) : filteredQuizzes.length === 0 ? (
        <p className="muted">No quizzes found</p>
      ) : (
        filteredQuizzes.map((q) => (
          <div
            key={q._id}
            className="quiz-card"
            onClick={() =>
              navigate(`/admin/academics/quizzes/${q._id}`)
            }
          >
            <h3>{q.title}</h3>

            <p className="meta">
              {standardMap[q.standard_id] || "-"} •{" "}
              {subjectMap[q.subject_id] || "-"}
            </p>

            <span className="meta">
              Teacher: {teacherMap[q.teacher_id] || "-"}
            </span>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminQuizzes;