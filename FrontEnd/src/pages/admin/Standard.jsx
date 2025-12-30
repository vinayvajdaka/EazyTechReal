import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";

const Standards = () => {
  const navigate = useNavigate();

  const {
    getStandards,
    updateStandard,
    deleteStandard,
    getStreams,
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editStream, setEditStream] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const stdRes = await getStandards();
    const streamRes = await getStreams();

    if (stdRes.success) setStandards(stdRes.standards);
    else toast.error(stdRes.message);

    if (streamRes.success) setStreams(streamRes.streams);

    setLoading(false);
  };

  const startEdit = (std) => {
    setEditingId(std._id);
    setEditName(std.name);
    setEditStream(std.stream_id?._id || "");
  };

  const handleUpdate = async (id) => {
    const newName = editName.trim();

    if (!newName) {
      toast.error("Standard name is required");
      return;
    }

    if (
      (newName === "11th" || newName === "12th") &&
      !editStream
    ) {
      toast.error("Stream is required for 11th & 12th");
      return;
    }

    if (!window.confirm("Update this standard?")) return;

    const payload = { name: newName };
    if (editStream) payload.stream_id = editStream;

    const res = await updateStandard(id, payload);

    if (res.success) {
      toast.success(res.message);
      setEditingId(null);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this standard?")) return;

    const res = await deleteStandard(id);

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
          <h1>Standards</h1>
          <p>Manage class standards</p>
        </div>

        <button
          className="primary-btn"
          onClick={() =>
            navigate("/admin/academics/standards/create")
          }
        >
          + Create Standard
        </button>
      </div>

      {/* TABLE */}
      <div className="streams-table">
        {loading ? (
          <p className="loading-text">Loading standards...</p>
        ) : standards.length === 0 ? (
          <p className="no-data">No standards found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Standard</th>
                <th>Stream</th>
                <th style={{ width: "240px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {standards.map((std) => (
                <tr key={std._id}>
                  {/* NAME */}
                  <td>
                    {editingId === std._id ? (
                      <input
                        value={editName}
                        onChange={(e) =>
                          setEditName(e.target.value)
                        }
                      />
                    ) : (
                      std.name
                    )}
                  </td>

                  {/* STREAM */}
                  <td>
                    {editingId === std._id ? (
                      <select
                        value={editStream}
                        onChange={(e) =>
                          setEditStream(e.target.value)
                        }
                      >
                        <option value="">No Stream</option>
                        {streams.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      std.stream_id?.name || "-"
                    )}
                  </td>

                  {/* ACTIONS */}
                  <td className="actions">
                    {editingId === std._id ? (
                      <>
                        <button
                          className="link-btn"
                          onClick={() =>
                            handleUpdate(std._id)
                          }
                        >
                          Save
                        </button>
                        <button
                          className="danger-btn"
                          onClick={() =>
                            setEditingId(null)
                          }
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="link-btn"
                          onClick={() =>
                            startEdit(std)
                          }
                        >
                          Edit
                        </button>
                        <button
                          className="danger-btn"
                          onClick={() =>
                            handleDelete(std._id)
                          }
                        >
                          Delete
                        </button>
                      </>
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

export default Standards;
