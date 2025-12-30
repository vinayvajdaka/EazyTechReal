import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";

const Streams = () => {
  const {
    createStream,
    getStreams,
    updateStream,
    deleteStream,
  } = useContext(AppContext);

  const [streams, setStreams] = useState([]);
  const [newStream, setNewStream] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    fetchStreams();
  }, []);

  const fetchStreams = async () => {
    setPageLoading(true);
    const res = await getStreams();

    if (res.success) {
      setStreams(res.streams);
    } else {
      toast.error(res.message);
    }

    setPageLoading(false);
  };

  const handleCreate = async () => {
    if (!newStream.trim()) {
      toast.error("Stream name is required");
      return;
    }

    setLoading(true);
    const res = await createStream(newStream.trim());

    if (res.success) {
      toast.success(res.message);
      setNewStream("");
      await fetchStreams();
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

 const handleUpdate = async (id) => {
  const newName = editName.trim();

  if (!newName) {
    toast.error("Stream name cannot be empty");
    return;
  }

  const currentStream = streams.find((s) => s._id === id);

  // 1️⃣ No change
  if (currentStream.name.toLowerCase() === newName.toLowerCase()) {
    toast.info("No changes detected");
    setEditingId(null);
    return;
  }

  // 2️⃣ Duplicate name check (frontend)
  const exists = streams.some(
    (s) =>
      s._id !== id &&
      s.name.toLowerCase() === newName.toLowerCase()
  );

  if (exists) {
    toast.error("Name Already Exists !");
    return;
  }

  // 3️⃣ Confirm
  const confirm = window.confirm("Update stream name?");
  if (!confirm) return;

  const res = await updateStream(id, newName);

  if (res.success) {
    toast.success(res.message);
    setEditingId(null);
    setEditName("");
    await fetchStreams();
  } else {
    toast.error(res.message);
  }
};


  const handleDelete = async (id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this stream?"
    );
    if (!confirm) return;

    const res = await deleteStream(id);

    if (res.success) {
      toast.success(res.message);
      await fetchStreams();
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="streams-page">
      {/* HEADER */}
      <div className="streams-header">
        <div>
          <h1>Streams</h1>
          <p>Manage academic streams</p>
        </div>

        <div className="add-stream">
          <input
            placeholder="New stream name"
            value={newStream}
            onChange={(e) => setNewStream(e.target.value)}
            disabled={loading}
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCreate}
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Adding..." : "+ Add"}
          </motion.button>
        </div>
      </div>

      {/* TABLE */}
      <div className="streams-table">
        {pageLoading ? (
          <p className="loading-text">Loading streams...</p>
        ) : streams.length === 0 ? (
          <p className="no-data">No streams found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Stream Name</th>
                <th style={{ width: "220px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {streams.map((s) => (
                <tr key={s._id}>
                  <td>
                    {editingId === s._id ? (
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="edit-input"
                      />
                    ) : (
                      s.name
                    )}
                  </td>

                  <td className="actions">
                    {editingId === s._id ? (
                      <>
                        <button
                          className="link-btn"
                          onClick={() => handleUpdate(s._id)}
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
                    ) : (
                      <>
                        <button
                          className="link-btn"
                          onClick={() => {
                            setEditingId(s._id);
                            setEditName(s.name);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-btn"
                          onClick={() => handleDelete(s._id)}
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

export default Streams;
