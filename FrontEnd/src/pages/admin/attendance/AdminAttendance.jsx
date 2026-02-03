import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/AdminAttendance.css";

const AdminAttendance = () => {
  const navigate = useNavigate();

  const {
    getAdminAttendance,
    getStandards,
    getAllBatches,
    getAllUsers,
    calculateAttendancePercentage,
    groupAttendanceByStudent,
  } = useContext(AppContext);

  const [attendance, setAttendance] = useState([]);
  const [standards, setStandards] = useState([]);
  const [batches, setBatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  /* FILTER STATES */
  const [standardFilter, setStandardFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");

  /* ================= INITIAL FETCH ================= */
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const stdRes = await getStandards();
    const batchRes = await getAllBatches();
    const userRes = await getAllUsers();

    if (stdRes?.success) setStandards(stdRes.standards);
    if (batchRes?.success) setBatches(batchRes.batches);
    if (userRes?.success) setUsers(userRes.users);

    setLoading(false);
  };

  /* ================= LOAD ATTENDANCE ================= */
  useEffect(() => {
    if (standardFilter === "all") {
      setAttendance([]);
      return;
    }

    loadAttendance();
  }, [standardFilter, batchFilter]);

  const loadAttendance = async () => {
    setLoading(true);

    const res = await getAdminAttendance({
      standardId: standardFilter,
      batchId: batchFilter !== "all" ? batchFilter : undefined,
    });

    if (res?.success) setAttendance(res.attendance);
    else toast.error("Failed to load attendance");

    setLoading(false);
  };

  /* ================= MAPS ================= */

  const studentMap = useMemo(() => {
    const map = {};
    users
      .filter((u) => u.role === "student")
      .forEach(
        (s) => (map[s._id] = `${s.first_name} ${s.last_name}`)
      );
    return map;
  }, [users]);

  /* ================= BATCHES BY STANDARD (FIXED) ================= */
  const standardBatches = useMemo(() => {
    if (standardFilter === "all") return [];

    return batches.filter((b) => {
      if (!b.standard_id) return false;

      // 🔑 SAME FIX AS TIMETABLE
      const stdId =
        typeof b.standard_id === "object"
          ? String(b.standard_id._id)
          : String(b.standard_id);

      return stdId === String(standardFilter);
    });
  }, [standardFilter, batches]);

  /* ================= GROUPED STUDENTS ================= */
  const groupedStudents = useMemo(() => {
    return groupAttendanceByStudent(attendance);
  }, [attendance, groupAttendanceByStudent]);

  return (
    <div className="attendance-page">
      <h2 className="page-title">Attendance</h2>

      {/* FILTERS */}
      <div className="filters">
        {/* STANDARD */}
        <select
          value={standardFilter}
          onChange={(e) => {
            setStandardFilter(e.target.value);
            setBatchFilter("all");
            setAttendance([]);
          }}
        >
          <option value="all">Select Standard</option>
          {standards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* BATCH */}
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          disabled={standardFilter === "all"}
        >
          <option value="all">All Batches</option>
          {standardBatches.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* CONTENT */}
      {loading ? (
        <div className="loader-wrap">
          <div className="loader" />
        </div>
      ) : standardFilter === "all" ? (
        <p className="muted">Please select a standard</p>
      ) : Object.keys(groupedStudents).length === 0 ? (
        <p className="muted">No attendance found</p>
      ) : (
        Object.values(groupedStudents).map(({ student, records }) => {
          const percent =
            calculateAttendancePercentage(records);

          return (
            <div
              key={student._id}
              className="attendance-card"
              onClick={() =>
                navigate(
                  `/admin/academics/attendance/${student._id}`
                )
              }
            >
              <div>
                <h3>
                  {studentMap[student._id] || "Student"}
                </h3>
                <p className="meta">
                  Lectures: {records.length}
                </p>
              </div>

              <div
                className={`percent ${
                  percent >= 75 ? "good" : "bad"
                }`}
              >
                {percent}%
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default AdminAttendance;