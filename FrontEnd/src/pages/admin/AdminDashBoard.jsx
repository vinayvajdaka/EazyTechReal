import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";

import UserChart from "../../components/dashboard/UserChart";
import AttendanceChart from "../../components/dashboard/AttendanceChart";

import "../../Styles/admin/AdminDashboard.css";

const AdminDashBoard = () => {
  const navigate = useNavigate();

  const {
    admin,
    getAllUsers,
    getAllBatches,
    getStandards,
    getAllQuizzesForAdmin,
    getAdminAttendance,
    calculateAttendancePercentage,
    getAllNotesAdmin,
    pendingInboxCount,
  } = useContext(AppContext);

  const [stats, setStats] = useState({});
  const [attendanceStats, setAttendanceStats] = useState({});
  const [recent, setRecent] = useState({ quizzes: [], notes: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);

    const usersRes = await getAllUsers();
    const batchesRes = await getAllBatches();
    const standardsRes = await getStandards();
    const quizzesRes = await getAllQuizzesForAdmin();
    const notesRes = await getAllNotesAdmin();
    const attRes = await getAdminAttendance();

    const users = usersRes?.users || [];

    const students = users.filter(u => u.role === "student").length;
    const teachers = users.filter(u => u.role === "teacher").length;
    const parents = users.filter(u => u.role === "parent").length;

    let avg = 0;
    let below75 = 0;

    if (attRes?.attendance?.length) {
      const grouped = {};
      attRes.attendance.forEach(a => {
        if (!grouped[a.student_id._id]) grouped[a.student_id._id] = [];
        grouped[a.student_id._id].push(a);
      });

      let total = 0;
      Object.values(grouped).forEach(records => {
        const p = calculateAttendancePercentage(records);
        total += p;
        if (p < 75) below75++;
      });

      avg = Math.round(total / Object.keys(grouped).length);
    }

    setStats({
      students,
      teachers,
      parents,
      batches: batchesRes?.batches?.length || 0,
      standards: standardsRes?.standards?.length || 0,
      quizzes: quizzesRes?.quizzes?.length || 0,
      inquiries: pendingInboxCount,
    });

    setAttendanceStats({ avg, below75 });

    setRecent({
      quizzes: quizzesRes?.quizzes?.slice(0, 5) || [],
      notes: notesRes?.notes?.slice(0, 5) || [],
    });

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* ================= WELCOME ================= */}
      <div className="dashboard-header">
        <h2>Welcome back, {admin?.first_name || "Admin"} 👋</h2>
        <p className="muted">
          Here’s what’s happening in your system today
        </p>
      </div>

      {/* ================= KPI ================= */}
      <div className="dashboard-grid">
        <Stat label="Students" value={stats.students} onClick={() => navigate("/admin/users")} />
        <Stat label="Teachers" value={stats.teachers} onClick={() => navigate("/admin/users")} />
        <Stat label="Parents" value={stats.parents} onClick={() => navigate("/admin/users")} />
        <Stat label="Batches" value={stats.batches} onClick={() => navigate("/admin/academics/batches")} />
        <Stat label="Standards" value={stats.standards} onClick={() => navigate("/admin/academics/standards")} />
        <Stat label="Inbox" value={stats.inquiries} highlight onClick={() => navigate("/admin/inbox")} />
      </div>

      {/* ================= ALERT ================= */}
      <div className="alert-card">
        <strong>⚠ Attention Needed</strong>
        <p>{stats.inquiries} pending inquiries need your response</p>
      </div>

      {/* ================= INSIGHTS ================= */}
      <div className="dashboard-section">
        <h3>Academic Insights</h3>
        <div className="insight-grid">
          <Insight label="Average Attendance" value={`${attendanceStats.avg}%`} good />
          <Insight label="Below 75%" value={attendanceStats.below75} danger />
        </div>
      </div>

      {/* ================= CHARTS ================= */}
      <div className="chart-grid">
        <div className="chart-card">
          <h4>User Distribution</h4>
          <UserChart
            students={stats.students}
            teachers={stats.teachers}
            parents={stats.parents}
          />
        </div>

        <div className="chart-card">
          <h4>Attendance Health</h4>
          <AttendanceChart
            avg={attendanceStats.avg}
            below75={attendanceStats.below75}
          />
        </div>
      </div>

      {/* ================= QUICK NAV ================= */}
      <div className="dashboard-section">
        <h3>Quick Navigation</h3>
        <div className="action-grid">
          <Action label="Users" onClick={() => navigate("/admin/users")} />
          <Action label="Batches" onClick={() => navigate("/admin/academics/batches")} />
          <Action label="Attendance" onClick={() => navigate("/admin/academics/attendance")} />
          <Action label="Quizzes" onClick={() => navigate("/admin/academics/quizzes")} />
          <Action label="Timetable" onClick={() => navigate("/admin/academics/timetable")} />
        </div>
      </div>

      {/* ================= RECENT ================= */}
      <div className="dashboard-section">
        <h3>Recent Activity</h3>
        <div className="recent-grid">
          <div className="detail-card">
            <h4>Recent Quizzes</h4>
            {recent.quizzes.map(q => (
              <p key={q._id} className="link" onClick={() => navigate(`/admin/academics/quizzes/${q._id}`)}>
                {q.title}
              </p>
            ))}
          </div>

          <div className="detail-card">
            <h4>Recent Notes</h4>
            {recent.notes.map(n => (
              <p key={n._id} className="meta">{n.title}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= SMALL COMPONENTS ================= */

const Stat = ({ label, value, highlight, onClick }) => (
  <div className={`stat-card ${highlight ? "highlight" : ""}`} onClick={onClick}>
    <p className="meta">{label}</p>
    <h3>{value}</h3>
  </div>
);

const Insight = ({ label, value, good, danger }) => (
  <div className={`insight-card ${good ? "good" : ""} ${danger ? "danger" : ""}`}>
    <p className="meta">{label}</p>
    <h3>{value}</h3>
  </div>
);

const Action = ({ label, onClick }) => (
  <div className="action-card" onClick={onClick}>
    <p className="meta">{label}</p>
  </div>
);

export default AdminDashBoard;