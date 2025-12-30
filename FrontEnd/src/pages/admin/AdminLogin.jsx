import { useState, useContext, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "./AdminLogin.css";


const AdminLogin = () => {
  const { login, loading, token, isVerified } = useContext(AppContext);
  const navigate = useNavigate();

  // UI state (triggers re-render)
  const [submitting, setSubmitting] = useState(false);

  // Logic lock (prevents race conditions)
  const isSubmitting = useRef(false); 

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  // 🔁 If already verified admin, skip login page
  useEffect(() => {
    if (token && isVerified) {
      navigate("/admin/dashboard");
    }
  }, [token, isVerified, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting.current) return;

    isSubmitting.current = true;
    setSubmitting(true);

    const delayedLoginPromise = new Promise(async (resolve, reject) => {
      try {
        // ⏳ force "Authenticating..." for UX
        await new Promise((r) => setTimeout(r, 1500));

        const resp = await login(form.username, form.password);

        if (!resp.success) {
          reject(new Error(resp.message));
        } else {
          resolve(resp.message);
        }
      } catch (err) {
        reject(err);
      }
    });

    toast.promise(delayedLoginPromise, {
      pending: "Authenticating...",
      success: {
        render({ data }) {
          return data;
        },
      },
      error: {
        render({ data }) {
          return data.message || "Login failed";
        },
      },
    });

    try {
      await delayedLoginPromise;
      navigate("/admin/dashboard");
    } catch {
      // stay on login
    } finally {
      isSubmitting.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <motion.div
        className="admin-login-card"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          EazyTech Admin
        </motion.h1>

        <motion.p
          className="subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Secure access to your dashboard
        </motion.p>

        <form onSubmit={handleSubmit}>
          <motion.div
            className="field"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Enter admin username"
              required
            />
          </motion.div>

          <motion.div
            className="field"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
            />
          </motion.div>

          <motion.button
            type="submit"
            className={`btn ${submitting ? "processing disabled" : ""}`}
            disabled={submitting}
            whileTap={!submitting ? { scale: 0.96 } : {}}
            whileHover={!submitting ? { scale: 1.03 } : {}}
          >
            {submitting ? "Authenticating..." : "Login"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
