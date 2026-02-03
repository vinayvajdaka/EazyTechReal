import { useEffect, useState, useContext, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/AdminAttendance.css";

const AdminAttendanceDetail = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const {
    getAdminAttendance,
    calculateAttendancePercentage,
  } = useContext(AppContext);

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */
  useEffect(() => {
    fetchAttendance();
  }, [studentId]);

  const fetchAttendance = async () => {
    setLoading(true);

    const res = await getAdminAttendance({
      studentId,
    });

    if (res?.success) {
      setAttendance(res.attendance);
    }

    setLoading(false);
  };

  /* ================= STATS ================= */
  const stats = useMemo(() => {
    const total = attendance.length;
    const present = attendance.filter(
      (a) => a.status === "present"
    ).length;

    return {
      total,
      present,
      absent: total - present,
      percent: calculateAttendancePercentage(attendance),
    };
  }, [attendance, calculateAttendancePercentage]);

  return (
    <div className="attendance-page">
      {/* BACK */}
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h2 className="page-title">Attendance Details</h2>

      {/* LOADER */}
      {loading ? (
        <div className="loader-wrap">
          <div className="loader" />
        </div>
      ) : attendance.length === 0 ? (
        <p className="muted">No attendance records</p>
      ) : (
        <>
          {/* ================= SUMMARY ================= */}
          <div className="detail-card">
            <div className="detail-grid">
              <div>
                <p className="meta">Total Lectures</p>
                <h3>{stats.total}</h3>
              </div>

              <div>
                <p className="meta">Present</p>
                <h3 className="score">{stats.present}</h3>
              </div>

              <div>
                <p className="meta">Absent</p>
                <h3 className="percent bad">{stats.absent}</h3>
              </div>

              <div>
                <p className="meta">Attendance %</p>
                <h3
                  className={`percent ${
                    stats.percent >= 75 ? "good" : "bad"
                  }`}
                >
                  {stats.percent}%
                </h3>
              </div>
            </div>
          </div>

          {/* ================= LIST ================= */}
          <div className="detail-card">
            {attendance.map((a) => {
              const subjectName =
                typeof a.subject_id === "object"
                  ? a.subject_id.name
                  : "—";

              const date = new Date(a.date).toLocaleDateString(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }
              );

              return (
                <div key={a._id} className="attendance-row">
                  <div>
                    <strong>{subjectName}</strong>
                    <div className="meta">{date}</div>
                  </div>

                  <div
                    className={`status ${
                      a.status === "present"
                        ? "present"
                        : "absent"
                    }`}
                  >
                    {a.status.toUpperCase()}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAttendanceDetail;