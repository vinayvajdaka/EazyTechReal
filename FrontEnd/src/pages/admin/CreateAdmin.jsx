import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateAdmin = () => {
  const navigate = useNavigate();
  const { createUser } = useContext(AppContext);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.username.trim() ||
      !form.password
    ) {
      toast.error("All fields are required");
      return;
    }

    setLoading(true);

    const payload = {
      role: "admin",
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      password: form.password,
    };

    const res = await createUser(payload);

    if (res.success) {
      toast.success(res.message || "Admin created successfully");

      // ✅ REDIRECT TO USERS LIST
      navigate("/admin/users");
    } else {
      toast.error(res.message || "Failed to create admin");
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
          <h1>Create Admin</h1>
          <p>System administrator account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Admin Details</h3>

            <div className="form-grid">
              <input
                name="first_name"
                placeholder="First Name"
                value={form.first_name}
                onChange={handleChange}
                disabled={loading}
              />

              <input
                name="last_name"
                placeholder="Last Name"
                value={form.last_name}
                onChange={handleChange}
                disabled={loading}
              />

              <input
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                disabled={loading}
              />

              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-actions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="submit-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Admin"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateAdmin;
