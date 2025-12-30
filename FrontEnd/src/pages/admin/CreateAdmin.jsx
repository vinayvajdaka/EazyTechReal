import { useState } from "react";
import { motion } from "framer-motion";
import "../../Styles/admin/CreateUserForm.css";

const CreateAdmin = () => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("CREATE ADMIN:", form);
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
          {/* ADMIN DETAILS */}
          <div className="form-section">
            <h3>Admin Details</h3>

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
              <input
                name="password"
                type="password"
                placeholder="Password"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* ACTION */}
          <div className="form-actions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="submit-btn"
            >
              Create Admin
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateAdmin;
