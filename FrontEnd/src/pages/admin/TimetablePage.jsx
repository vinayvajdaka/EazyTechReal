import { useEffect, useState, useContext } from "react";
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
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [batches, setBatches] = useState([]);

  const [standardId, setStandardId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  /* FETCH STANDARDS */
  useEffect(() => {
    loadStandards();
  }, []);

  const loadStandards = async () => {
    const res = await getStandards();
    if (res.success) setStandards(res.standards);
  };

  /* FETCH BATCHES WHEN STANDARD SELECTED */
  useEffect(() => {
    if (!standardId) return;

    loadBatches();
    setBatchId("");
    setTimetable(null);
    setNotFound(false);
  }, [standardId]);

  const loadBatches = async () => {
    const res = await getAllBatches();
    if (res.success) {
      const filtered = res.batches.filter((b) => {
  const batchStandardId =
    typeof b.standard_id === "object"
      ? b.standard_id._id
      : b.standard_id;

  return batchStandardId === standardId;
});

      setBatches(filtered);
    }
  };

  /* FETCH TIMETABLE WHEN BATCH SELECTED */
  useEffect(() => {
    if (!batchId) return;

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

  return (
    <div className="streams-page">
      {/* HEADER */}
      <div className="streams-header">
        <div>
          <h1>Timetable</h1>
          <p>Manage batch-wise timetables</p>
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
      <div className="add-stream">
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
          disabled={!standardId}
        >
          <option value="">Select Batch</option>
          {batches.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* STATES */}
      {!standardId && (
        <p className="no-data">
          Select standard and batch to view timetable
        </p>
      )}

      {standardId && !batchId && (
        <p className="no-data">Select a batch to continue</p>
      )}

      {loading && <p className="loading-text">Loading timetable...</p>}

      {notFound && batchId && (
        <p className="no-data">No timetable found for this batch</p>
      )}

      {timetable && (
        <div className="streams-table">
          <TimetableView days={timetable.days}/>

          <div className="actions" style={{ padding: 16 }}>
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
