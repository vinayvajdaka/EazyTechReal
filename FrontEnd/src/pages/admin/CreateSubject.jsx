import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css";

const CreateSubject = () => {
  const navigate = useNavigate();
  const { createSubject, getStandards } = useContext(AppContext);

  const [name, setName] = useState("");
  const [standardId, setStandardId] = useState("");
  const [standards, setStandards] = useState([]);
  const [selectedStream, setSelectedStream] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStandards();
  }, []);

  const fetchStandards = async () => {
    const res = await getStandards();
    if (res.success) {
      setStandards(res.standards);
    }
  };

  const handleStandardChange = (id) => {
    setStandardId(id);

    const std = standards.find((s) => s._id === id);
    setSelectedStream(std?.stream_id?.name || "—");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Subject name is required");
      return;
    }

    if (!standardId) {
      toast.error("Standard is required");
      return;
    }

    setLoading(true);

    const res = await createSubject({
      name: name.trim(),
      standard_id: standardId,
    });

    if (res.success) {
      toast.success(res.message);
      navigate("/admin/academics/subjects");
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
          <h1>Create Subject</h1>
          <p>Add a subject under a standard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Subject Details</h3>

            <div className="form-grid">
              {/* SUBJECT NAME */}
              <input
                placeholder="Subject name (e.g. Maths)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              {/* STANDARD */}
              <div className="select-wrapper">
                <select
                  value={standardId}
                  onChange={(e) =>
                    handleStandardChange(e.target.value)
                  }
                >
                  <option value="">Select Standard</option>
                  {standards.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* STREAM (READ ONLY) */}
              <input
                placeholder="Stream (auto)"
                value={selectedStream}
                disabled
              />
            </div>
          </div>

          <div className="form-actions">
            <motion.button
              className="submit-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Subject"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateSubject;
