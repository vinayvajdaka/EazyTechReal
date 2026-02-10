import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";
import TimetableView from "./Timetableview";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Timetable = () => {
  const navigate = useNavigate();

  const {
    getStandards,
    getAllBatches,
    getTimetableByBatch,
    deleteTimetable,
    getAllUsers,
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [batches, setBatches] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [standardId, setStandardId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [noUsableBatch, setNoUsableBatch] = useState(false);

  /* ---------------- TEACHER MAP ---------------- */
  const teacherMap = useMemo(() => {
    const map = {};
    teachers.forEach((t) => {
      map[t._id] = `${t.first_name} ${t.last_name}`;
    });
    return map;
  }, [teachers]);

  /* ---------------- LOAD STANDARDS + TEACHERS ---------------- */
  useEffect(() => {
    loadStandards();
    loadTeachers();
  }, []);

  const loadStandards = async () => {
    const res = await getStandards();
    if (res.success) setStandards(res.standards);
  };

  const loadTeachers = async () => {
    const res = await getAllUsers();
    if (res.success) {
      setTeachers(res.users.filter((u) => u.role === "teacher"));
    }
  };

  /* ---------------- STANDARD → BATCH ---------------- */
  useEffect(() => {
    if (!standardId) {
      resetAll();
      return;
    }
    fetchBatchesForStandard();
  }, [standardId]);

  const resetAll = () => {
    setBatches([]);
    setBatchId("");
    setTimetable(null);
    setNotFound(false);
    setNoUsableBatch(false);
  };

  const fetchBatchesForStandard = async () => {
    const res = await getAllBatches();
    if (!res.success) return;

    const standardBatches = res.batches.filter((b) => {
      const stdId =
        typeof b.standard_id === "object"
          ? b.standard_id._id
          : b.standard_id;
      return stdId === standardId;
    });

    const activeBatches = standardBatches.filter(
      (b) => b.is_active === true
    );

    setBatches(activeBatches);
    setBatchId("");
    setTimetable(null);
    setNotFound(false);
    setNoUsableBatch(activeBatches.length === 0);
  };

  /* ---------------- FETCH TIMETABLE ---------------- */
  useEffect(() => {
    if (!batchId) {
      setTimetable(null);
      setNotFound(false);
      return;
    }
    fetchTimetable();
  }, [batchId]);

  const fetchTimetable = async () => {
    setLoading(true);

    const res = await getTimetableByBatch(batchId);

    if (res.success) {
      setTimetable(res.timetable);
      setNotFound(false);
    } else if (res.notFound) {
      setTimetable(null);
      setNotFound(true);
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async () => {
    if (!window.confirm("Delete this timetable?")) return;

    const res = await deleteTimetable(timetable._id);

    if (res.success) {
      toast.success(res.message);
      setTimetable(null);
      setNotFound(true);
    }
  };

  /* ---------------- DOWNLOAD PDF ---------------- */
  const handleDownloadPDF = () => {
    if (!timetable) return;

    const standardName =
      standards.find((s) => s._id === standardId)?.name || "-";

    const batchName =
      batches.find((b) => b._id === batchId)?.name || "-";

    const dayLabels = {
      mon: "Monday",
      tue: "Tuesday",
      wed: "Wednesday",
      thu: "Thursday",
      fri: "Friday",
      sat: "Saturday",
    };

    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);

    doc.setFontSize(10);
    doc.text("Timetable Report", pageWidth - 14, 18, {
      align: "right",
    });

    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Standard: ${standardName}`, 14, 44);
    doc.text(`Batch: ${batchName}`, 14, 50);

    let y = 60;

    timetable.days.forEach((day) => {
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text(dayLabels[day.day], 14, y);
      y += 4;

      if (!day.lectures.length) {
        doc.setFontSize(10);
        doc.setTextColor(107, 114, 128);
        doc.text("No lectures scheduled", 14, y + 4);
        y += 12;
        return;
      }

      const rows = day.lectures.map((lec) => {
        const subject =
          typeof lec.subject_id === "object"
            ? lec.subject_id.name
            : "-";

        let teacher = "Not assigned";
        if (lec.teacher_id) {
          teacher =
            typeof lec.teacher_id === "object"
              ? `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`
              : teacherMap[lec.teacher_id] || "Not assigned";
        }

        return [
          `${lec.start_time} - ${lec.end_time}`,
          subject,
          teacher,
        ];
      });

      autoTable(doc, {
        startY: y + 6,
        head: [["Time", "Subject", "Teacher"]],
        body: rows,
        theme: "grid",
        headStyles: { fillColor: [99, 102, 241], textColor: 255 },
        styles: { fontSize: 9, cellPadding: 4 },
      });

      y = doc.lastAutoTable.finalY + 10;
    });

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
      `Timetable_${standardName}_${batchName}_${today}.pdf`
    );
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="streams-page">
      <div className="streams-header">
        <div>
          <h1>Timetable</h1>
          <p>Manage batch-wise class schedules</p>
        </div>

        {timetable && (
          <button
            className="secondary-btn"
            onClick={handleDownloadPDF}
          >
            Download PDF
          </button>
        )}
      </div>

      {/* FILTERS */}
      <div className="add-stream timetable-filters">
        <select
          value={standardId}
          onChange={(e) => setStandardId(e.target.value)}
        >
          <option value="">Select Standard</option>
          {standards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          disabled={!standardId || noUsableBatch}
        >
          <option value="">
            {noUsableBatch ? "No active batches" : "Select Batch"}
          </option>
          {batches.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* 👇 RESTORED BLOCK */}
      {standardId && noUsableBatch && (
        <div className="info-box">
          <p>
            No active batches found for this standard.
            <br />
            Please create and activate a batch first.
          </p>

          <button
            className="primary-btn"
            style={{ marginTop: 12 }}
            onClick={() =>
              navigate("/admin/academics/batches/create", {
                state: { standardId },
              })
            }
          >
            + Create Batch
          </button>
        </div>
      )}

      {timetable && (
        <div className="streams-table timetable-container">
          <TimetableView
            days={timetable.days}
            teacherMap={teacherMap}
          />

          <div className="actions timetable-actions">
            <button
              className="link-btn"
              onClick={() =>
                navigate("/admin/academics/timetable/create", {
                  state: { timetable },
                })
              }
            >
              Edit
            </button>

            <button
              className="danger-btn"
              onClick={handleDelete}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timetable;