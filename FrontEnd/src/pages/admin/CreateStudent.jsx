import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateStudent = () => {
  const navigate = useNavigate();

  const {
    createUser,
    getStandards,
    getAllBatches,
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [batches, setBatches] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    confirm_password: "",
    standard_id: "",
    batch_id: "",
  });

  const [loading, setLoading] = useState(false);

  /* FETCH STANDARDS & BATCHES */
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const stdRes = await getStandards();
    const batchRes = await getAllBatches();

    if (stdRes.success) setStandards(stdRes.standards);
    if (batchRes.success) setBatches(batchRes.batches);
  };

  /* FILTER BATCHES BY STANDARD */
  const filteredBatches = batches.filter(
    (b) => b.standard_id?._id === form.standard_id && b.is_active
  );

  /* HANDLE CHANGE */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "standard_id" ? { batch_id: "" } : {}),
    }));
  };

  /* SUBMIT */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.standard_id) {
      toast.error("Standard is required");
      return;
    }

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    const payload = {
      username: form.username.trim(),
      password: form.password,
      role: "student",
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      standard_id: form.standard_id,
      batch_id: form.batch_id || undefined,
    };

    const res = await createUser(payload);

    if (res.success) {
      toast.success("Student created successfully");
      navigate("/admin/users");
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* HEADER */}
        <div className="form-header">
          <h1>Create Student</h1>
          <p>Student account & class assignment</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* STUDENT DETAILS */}
          <div className="form-section">
            <h3>Student Details</h3>

            <div className="form-grid">
              <input
                name="first_name"
                placeholder="First Name"
                value={form.first_name}
                onChange={handleChange}
                required
              />

              <input
                name="last_name"
                placeholder="Last Name"
                value={form.last_name}
                onChange={handleChange}
                required
              />

              <input
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            {/* PASSWORD GROUP */}
            <div className="password-row">
              <div className="password-wrapper">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((p) => !p)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <div className="password-wrapper">
                <input
                  name="confirm_password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* CLASS ASSIGNMENT */}
          <div className="form-section">
            <h3>Class Assignment</h3>

            <div className="form-grid">
              <div className="select-wrapper">
                <select
                  name="standard_id"
                  value={form.standard_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Standard</option>
                  {standards.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="select-wrapper">
                <select
                  name="batch_id"
                  value={form.batch_id}
                  onChange={handleChange}
                  disabled={!form.standard_id}
                >
                  <option value="">
                    {form.standard_id
                      ? "Select Batch (optional)"
                      : "Select Standard first"}
                  </option>

                  {filteredBatches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ACTION */}
          <div className="form-actions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="submit-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Student"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateStudent;
