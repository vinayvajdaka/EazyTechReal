import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateParent = () => {
  const navigate = useNavigate();
  const { getAllUsers, getStandards, createUser } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStandard, setSelectedStandard] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    confirm_password: "",
    children: [],
  });

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    const s = await getStandards();
    if (s.success) setStandards(s.standards);
  };

  const loadStudentsByStandard = async (stdId) => {
    setSelectedStandard(stdId);
    setForm((prev) => ({ ...prev, children: [] }));

    const res = await getAllUsers();
    if (!res.success) return;

    const eligible = res.users.filter(
      (u) =>
        u.role === "student" &&
        u.status === "active" &&
        u.standard_id === stdId &&
        !res.users.some(
          (p) => p.role === "parent" && p.children?.includes(u._id)
        )
    );

    setStudents(eligible);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addChild = (id) => {
    if (!form.children.includes(id)) {
      setForm({ ...form, children: [...form.children, id] });
    }
  };

  const removeChild = (id) => {
    setForm({
      ...form,
      children: form.children.filter((x) => x !== id),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    const res = await createUser({
      role: "parent",
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      password: form.password,
      children: form.children,
    });

    if (res.success) {
      toast.success("Parent created successfully");
      navigate("/admin/users");
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="form-header">
          <h1>Create Parent</h1>
          <p>Parent account and student linking</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* BASIC DETAILS */}
          <div className="form-section">
            <h3>Parent Details</h3>

            <div className="form-grid">
              <input
                name="first_name"
                placeholder="First Name"
                onChange={handleChange}
                required
              />
              <input
                name="last_name"
                placeholder="Last Name"
                onChange={handleChange}
                required
              />
              <input
                name="username"
                placeholder="Username"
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
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* STANDARD */}
          <div className="form-section">
            <h3>Select Standard</h3>

            <select onChange={(e) => loadStudentsByStandard(e.target.value)}>
              <option value="">Select Standard</option>
              {standards.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* CHILDREN */}
          <div className="form-section">
            <h3>Assign Children</h3>

            <select
              disabled={!selectedStandard}
              onChange={(e) => addChild(e.target.value)}
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.first_name} {s.last_name}
                </option>
              ))}
            </select>

            {!selectedStandard && (
              <div className="helper-text">Select standard first</div>
            )}

            <div className="chip-list">
              {form.children.map((id) => {
                const s = students.find((x) => x._id === id);
                return (
                  <span key={id} className="chip">
                    {s?.first_name} {s?.last_name}
                    <button type="button" onClick={() => removeChild(id)}>
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="form-actions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              className="submit-btn"
            >
              Create Parent
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateParent;
