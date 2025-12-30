import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css";

const CreateStandard = () => {
  const navigate = useNavigate();
  const { createStandard, getStreams } = useContext(AppContext);

  const [name, setName] = useState("");
  const [streamId, setStreamId] = useState("");
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔁 Load streams
  useEffect(() => {
    fetchStreams();
  }, []);

  const fetchStreams = async () => {
    const res = await getStreams();
    if (res.success) setStreams(res.streams);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Standard name is required");
      return;
    }

    // Rule: 11th & 12th require stream
    if (
      (name === "11th" || name === "12th") &&
      !streamId
    ) {
      toast.error("Stream is required for 11th & 12th");
      return;
    }

    setLoading(true);

    const payload = { name: name.trim() };
    if (streamId) payload.stream_id = streamId;

    const res = await createStandard(payload);

    if (res.success) {
      toast.success(res.message);
      navigate("/admin/academics/standards");
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="form-header">
          <h1>Create Standard</h1>
          <p>Add a new class standard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Standard Details</h3>

            <div className="form-grid">
              <input
                placeholder="Standard (e.g. 10th)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="select-wrapper">
                <select
                  value={streamId}
                  onChange={(e) =>
                    setStreamId(e.target.value)
                  }
                >
                  <option value="">No Stream</option>
                  {streams.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              className="submit-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Standard"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateStandard;
