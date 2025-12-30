import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";

const Streams = () => {
  const { createStream, getStreams } = useContext(AppContext);

  const [streams, setStreams] = useState([]);
  const [newStream, setNewStream] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // 🔁 FETCH ON LOAD
  useEffect(() => {
    fetchStreams();
  }, []);

  const fetchStreams = async () => {
    setPageLoading(true);
    const res = await getStreams();

    console.log(`response stream : ${res}`)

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
      await fetchStreams(); // ✅ KEY FIX
    } else {
      toast.error(res.message);
    }

    setLoading(false);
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
              </tr>
            </thead>
            <tbody>
              {streams.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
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
