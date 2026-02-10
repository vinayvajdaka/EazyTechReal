import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/AdminAttendance.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

  const standardBatches = useMemo(() => {
    if (standardFilter === "all") return [];

    return batches.filter((b) => {
      const stdId =
        typeof b.standard_id === "object"
          ? String(b.standard_id._id)
          : String(b.standard_id);

      return stdId === String(standardFilter);
    });
  }, [standardFilter, batches]);

  const groupedStudents = useMemo(() => {
    return groupAttendanceByStudent(attendance);
  }, [attendance, groupAttendanceByStudent]);

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = () => {
    if (!attendance.length) return;

    const standardName =
      standards.find((s) => s._id === standardFilter)?.name ||
      "-";

    const batchName =
      batchFilter === "all"
        ? "All Batches"
        : batches.find((b) => b._id === batchFilter)?.name ||
          "-";

    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    /* HEADER */
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);

    doc.setFontSize(10);
    doc.text("Attendance Report", pageWidth - 14, 18, {
      align: "right",
    });

    /* META */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Standard: ${standardName}`, 14, 44);
    doc.text(`Batch: ${batchName}`, 14, 50);

    /* TABLE */
    const rows = Object.values(groupedStudents).map(
      ({ student, records }) => [
        studentMap[student._id] || "Student",
        records.length,
        `${calculateAttendancePercentage(records)}%`,
      ]
    );

    autoTable(doc, {
      startY: 60,
      head: [["Student", "Lectures", "Attendance %"]],
      body: rows,
      theme: "grid",
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
    });

    /* FOOTER */
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth / 2,
        290,
        { align: "center" }
      );
    }

    doc.save(
      `Attendance_${standardName}_${batchName}_${today}.pdf`
    );
  };

  return (
    <div className="attendance-page">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2 className="page-title">Attendance</h2>

        {standardFilter !== "all" && attendance.length > 0 && (
          <button
            className="secondary-btn"
            onClick={handleDownloadPDF}
          >
            Download PDF
          </button>
        )}
      </div>

      {/* FILTERS */}
      <div className="filters">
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