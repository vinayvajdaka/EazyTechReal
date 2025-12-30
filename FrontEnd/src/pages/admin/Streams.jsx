import { useState } from "react";
import { motion } from "framer-motion";
import "../../Styles/admin/Streams.css";

const demoStreams = [
  { id: 1, name: "Science" },
  { id: 2, name: "Commerce" },
  { id: 3, name: "Arts" },
];

const Streams = () => {
  const [streams, setStreams] = useState(demoStreams);
  const [newStream, setNewStream] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const addStream = () => {
    if (!newStream.trim()) return;

    setStreams([
      ...streams,
      { id: Date.now(), name: newStream.trim() },
    ]);
    setNewStream("");
  };

  const startEdit = (stream) => {
    setEditingId(stream.id);
    setEditName(stream.name);
  };

  const saveEdit = (id) => {
    setStreams(
      streams.map((s) =>
        s.id === id ? { ...s, name: editName.trim() } : s
      )
    );
    setEditingId(null);
    setEditName("");
  };

  const deleteStream = (id) => {
    if (!window.confirm("Delete this stream?")) return;
    setStreams(streams.filter((s) => s.id !== id));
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
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addStream}
            className="primary-btn"
          >
            + Add
          </motion.button>
        </div>
      </div>

      {/* TABLE */}
      <div className="streams-table">
        <table>
          <thead>
            <tr>
              <th>Stream Name</th>
              <th style={{ width: "200px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {streams.length === 0 ? (
              <tr>
                <td colSpan="2" className="no-data">
                  No streams found
                </td>
              </tr>
            ) : (
              streams.map((stream) => (
                <tr key={stream.id}>
                  <td>
                    {editingId === stream.id ? (
                      <input
                        className="edit-input"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    ) : (
                      stream.name
                    )}
                  </td>

                  <td className="actions">
                    {editingId === stream.id ? (
                      <button
                        className="link-btn"
                        onClick={() => saveEdit(stream.id)}
                      >
                        Save
                      </button>
                    ) : (
                      <>
                        <button
                          className="link-btn"
                          onClick={() => startEdit(stream)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-btn"
                          onClick={() => deleteStream(stream.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Streams;
