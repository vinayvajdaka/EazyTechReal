import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css"; // 👈 your CSS

const CreateStandard = () => {
  const { createStandard, getStreams } = useContext(AppContext);

  const [name, setName] = useState("");
  const [streamId, setStreamId] = useState("");
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStreams();
  }, []);

  const fetchStreams = async () => {
    const res = await getStreams();
    if (res.success) setStreams(res.streams);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const stdName = name.trim();

    if (!stdName) {
      toast.error("Standard name is required");
      return;
    }

    if (
      (stdName === "11th" || stdName === "12th") &&
      !streamId
    ) {
      toast.error("Stream is required for 11th & 12th");
      return;
    }

    const payload = { name: stdName };
    if (streamId) payload.stream_id = streamId;

    setLoading(true);
    const res = await createStandard(payload);

    if (res.success) {
      toast.success(res.message);
      setName("");
      setStreamId("");
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0, y: 18 }}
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
              {/* STANDARD NAME */}
              <input
              required={true}
                placeholder="Standard (e.g. 10th)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              {/* STREAM SELECT */}
              <div className="select-wrapper">
                <select 
                  value={streamId}
                  onChange={(e) => setStreamId(e.target.value)}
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
            <motion.button
              type="submit"
              className="submit-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Standard"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateStandard;
