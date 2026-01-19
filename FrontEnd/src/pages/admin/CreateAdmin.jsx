import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateAdmin = () => {
  const navigate = useNavigate();
  const { createUser } = useContext(AppContext);

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    confirm_password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.first_name || !form.last_name || !form.username || !form.password || !form.confirm_password) {
      toast.error("All fields are required");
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

    const res = await createUser({
      role: "admin",
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      password: form.password,
    });

    if (res?.success) {
      toast.success("Admin created successfully");
      navigate("/admin/users");
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="create-user-page">
      <motion.div className="create-user-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="form-header">
          <h1>Create Admin</h1>
          <p>System administrator account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Admin Details</h3>

            <div className="form-grid">
              <input name="first_name" placeholder="First Name" onChange={handleChange} />
              <input name="last_name" placeholder="Last Name" onChange={handleChange} />
              <input name="username" placeholder="Username" onChange={handleChange} />
            </div>

            <div className="password-row">
              <div className="password-wrapper">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  onChange={handleChange}
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <div className="password-wrapper">
                <input
                  name="confirm_password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <motion.button whileHover={{ scale: 1.03 }} className="submit-btn">
              Create Admin
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateAdmin;
