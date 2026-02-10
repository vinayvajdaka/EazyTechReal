import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";

const Batches = () => {
  const navigate = useNavigate();

  const {
    getAllBatches,
    updateBatch,
    disableBatch,
    getStandards,
  } = useContext(AppContext);

  const [batches, setBatches] = useState([]);
  const [standards, setStandards] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editStandard, setEditStandard] = useState("");
  const [loading, setLoading] = useState(true);

  /* 🔽 FILTER STATE */
  const [standardFilter, setStandardFilter] = useState("all");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const batchRes = await getAllBatches();
    const stdRes = await getStandards();

    if (batchRes.success) setBatches(batchRes.batches);
    else toast.error("Failed to load batches");

    if (stdRes.success) setStandards(stdRes.standards);

    setLoading(false);
  };

  /* 🔽 FILTERED BATCHES */
  const filteredBatches = useMemo(() => {
    if (standardFilter === "all") return batches;

    return batches.filter(
      (b) => b.standard_id?._id === standardFilter
    );
  }, [batches, standardFilter]);

  const startEdit = (batch) => {
    setEditingId(batch._id);
    setEditName(batch.name);
    setEditStandard(batch.standard_id?._id || "");
  };

  const saveEdit = async (id) => {
    if (!editName.trim() || !editStandard) {
      toast.error("Batch name and standard are required");
      return;
    }

    const res = await updateBatch(id, {
      name: editName.trim(),
      standard_id: editStandard,
    });

    if (res.success) {
      toast.success(res.message);
      setEditingId(null);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  const handleToggleStatus = async (batch) => {
    const nextStatus = !batch.is_active;

    const msg = nextStatus
      ? "Activate this batch?"
      : "Deactivate this batch? Students will be unassigned.";

    if (!window.confirm(msg)) return;

    const res = await disableBatch(batch._id, nextStatus);

    if (res.success) {
      toast.success(res.message);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="streams-page">
      {/* HEADER */}
      <div className="streams-header">
        <div>
          <h1>Batches</h1>
          <p>Manage batches and student grouping</p>
        </div>

        <button
          className="primary-btn"
          onClick={() =>
            navigate("/admin/academics/batches/create")
          }
        >
          + Create Batch
        </button>
      </div>

      {/* 🔽 FILTER */}
      <div className="streams-filters">
        <div className="filter-group">
          <label>Standard</label>
          <select
            value={standardFilter}
            onChange={(e) => setStandardFilter(e.target.value)}
          >
            <option value="all">All Standards</option>
            {standards.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TABLE */}
      <div className="streams-table">
        {loading ? (
          <p className="loading-text">Loading batches...</p>
        ) : filteredBatches.length === 0 ? (
          <p className="no-data">No batches found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Batch</th>
                <th>Standard</th>
                <th>Status</th>
                <th style={{ width: 420 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBatches.map((batch) => (
                <tr key={batch._id}>
                  {/* NAME */}
                  <td>
                    {editingId === batch._id ? (
                      <input
                        value={editName}
                        onChange={(e) =>
                          setEditName(e.target.value)
                        }
                      />
                    ) : (
                      batch.name
                    )}
                  </td>

                  {/* STANDARD */}
                  <td>
                    {editingId === batch._id ? (
                      <select
                        value={editStandard}
                        onChange={(e) =>
                          setEditStandard(e.target.value)
                        }
                      >
                        <option value="">Select Standard</option>
                        {standards.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      batch.standard_id?.name || "-"
                    )}
                  </td>

                  {/* STATUS */}
                  <td>
                    <span
                      className={`status ${
                        batch.is_active ? "active" : "inactive"
                      }`}
                    >
                      {batch.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="actions">
                    {editingId === batch._id ? (
                      <>
                        <button
                          className="link-btn"
                          onClick={() => saveEdit(batch._id)}
                        >
                          Save
                        </button>
                        <button
                          className="danger-btn"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : batch.is_active ? (
                      <>
                        <button
                          className="link-btn"
                          onClick={() => startEdit(batch)}
                        >
                          Edit
                        </button>

                        <button
                          className="danger-btn"
                          onClick={() => handleToggleStatus(batch)}
                        >
                          Deactivate
                        </button>

                        <button
                          className="link-btn"
                          onClick={() =>
                            navigate(
                              `/admin/academics/batches/${batch._id}`
                            )
                          }
                        >
                          View Students
                        </button>

                        <button
                          className="link-btn"
                          onClick={() =>
                            navigate(
                              `/admin/academics/batches/${batch._id}/assign`
                            )
                          }
                        >
                          Assign Students
                        </button>
                      </>
                    ) : (
                      <button
                        className="action-link success"
                        onClick={() => handleToggleStatus(batch)}
                      >
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Batches;
