import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";
import TimetableView from "./Timetableview";

const Timetable = () => {
  const navigate = useNavigate();

  const {
    getStandards,
    getAllBatches,
    getTimetableByBatch,
    deleteTimetable,
    getAllUsers, // ✅ REQUIRED
  } = useContext(AppContext);

  /* ---------------- STATE ---------------- */
  const [standards, setStandards] = useState([]);
  const [batches, setBatches] = useState([]);
  const [teachers, setTeachers] = useState([]); // ✅ ADD THIS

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

    if (!res.success) {
      toast.error("Failed to load batches");
      return;
    }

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
    } else {
      toast.error(res.message);
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="streams-page">
      {/* HEADER */}
      <div className="streams-header">
        <div>
          <h1>Timetable</h1>
          <p>Manage batch-wise class schedules</p>
        </div>

        {notFound && batchId && (
          <button
            className="primary-btn"
            onClick={() =>
              navigate("/admin/academics/timetable/create", {
                state: { standardId, batchId },
              })
            }
          >
            + Create Timetable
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

      {/* STATES */}
      {!standardId && (
        <p className="no-data">Select a standard and batch to view timetable</p>
      )}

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

      {loading && <p className="loading-text">Loading timetable...</p>}

      {notFound && batchId && (
        <p className="no-data">No timetable created for this batch</p>
      )}

      {/* TIMETABLE */}
      {timetable && (
        <div className="streams-table timetable-container">
          <TimetableView
            days={timetable.days}
            teacherMap={teacherMap}
          />

          {console.log(timetable.days)}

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

            <button className="danger-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timetable;
