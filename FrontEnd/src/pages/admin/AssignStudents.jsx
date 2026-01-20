import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AssignStudents.css";

const AssignStudents = () => {
  const { id } = useParams(); // batch_id
  const navigate = useNavigate();

  const {
    getAllUsers,
    getBatchById,
    assignStudentsToBatch,
  } = useContext(AppContext);

  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);

    /* 🔥 1. LOAD BATCH FIRST */
    const batchRes = await getBatchById(id);
    if (!batchRes?.success) {
      toast.error("Failed to load batch");
      navigate(-1);
      return;
    }

    const batchData = batchRes.batch;
    setBatch(batchData);

    /* 🔥 2. LOAD USERS */
    const userRes = await getAllUsers();
    if (!userRes?.success) {
      toast.error("Failed to load students");
      setLoading(false);
      return;
    }

    /* 🔥 3. FILTER STUDENTS CORRECTLY */
    const eligibleStudents = userRes.users.filter((u) => {
      return (
        u.role === "student" &&
        u.status === "active" &&
        !u.batch_id && // not already assigned
        String(u.standard_id) === String(batchData.standard_id?._id)
      );
    });

    setStudents(eligibleStudents);
    setLoading(false);
  };

  const toggle = (sid) => {
    setSelected((p) =>
      p.includes(sid) ? p.filter((x) => x !== sid) : [...p, sid]
    );
  };

  const assign = async () => {
    if (!selected.length) {
      toast.error("Select at least one student");
      return;
    }

    const res = await assignStudentsToBatch(id, selected);

    if (res.success) {
      toast.success("Students assigned successfully");
      navigate(-1);
    } else {
      toast.error(res.message || "Assign failed");
    }
  };

  return (
    <div className="assign-page">
      <div className="assign-header">
        <h1>Assign Students</h1>
        <p>
          Batch: <b>{batch?.name}</b> • Standard:{" "}
          <b>{batch?.standard_id?.name}</b>
        </p>
      </div>

      <div className="assign-card">
        {loading ? (
          <div className="round-loader" />
        ) : students.length === 0 ? (
          <p className="no-data">
            No eligible students found for this standard
          </p>
        ) : (
          <div className="assign-list">
            {students.map((s) => (
              <label key={s._id} className="assign-item">
                <input
                  type="checkbox"
                  checked={selected.includes(s._id)}
                  onChange={() => toggle(s._id)}
                />

                <div className="assign-info">
                  <span className="name">
                    {s.first_name} {s.last_name}
                  </span>
                  <span className="sub">
                    {batch.standard_id?.name}
                  </span>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="assign-actions">
        <button className="secondary-btn" onClick={() => navigate(-1)}>
          Cancel
        </button>

        <button className="primary-btn" onClick={assign}>
          Assign Selected ({selected.length})
        </button>
      </div>
    </div>
  );
};

export default AssignStudents;
