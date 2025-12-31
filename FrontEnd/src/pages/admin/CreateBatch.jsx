import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css";

const CreateBatch = () => {
  const navigate = useNavigate();
  const { createBatch, getStandards } = useContext(AppContext);

  const [name, setName] = useState("");
  const [standardId, setStandardId] = useState("");
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStandards();
  }, []);

  const fetchStandards = async () => {
    const res = await getStandards();
    if (res.success) {
      setStandards(res.standards);
    } else {
      toast.error(res.message || "Failed to load standards");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Batch name is required");
      return;
    }

    if (!standardId) {
      toast.error("Standard is required");
      return;
    }

    setLoading(true);

    const res = await createBatch({
      name: name.trim(),
      standard_id: standardId,
    });

    if (res.success) {
      toast.success(res.message || "Batch created");
      navigate("/admin/academics/batches");
    } else {
      toast.error(res.message || "Failed to create batch");
    }

    setLoading(false);
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="form-header">
          <h1>Create Batch</h1>
          <p>Create a batch and assign it to a standard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Batch Details</h3>

            <div className="form-grid">
              {/* BATCH NAME */}
              <input
                placeholder="Batch name (e.g. Batch A)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              {/* STANDARD */}
              <div className="select-wrapper">
                <select
                  value={standardId}
                  onChange={(e) =>
                    setStandardId(e.target.value)
                  }
                >
                  <option value="">Select Standard</option>
                  {standards.map((std) => (
                    <option key={std._id} value={std._id}>
                      {std.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <motion.button
              className="submit-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Batch"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateBatch;
