import { useState } from "react";
import { motion } from "framer-motion";
import "../../Styles/admin/CreateUserForm.css";

const CreateParent = () => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    children: [],
  });

  const [childInput, setChildInput] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addChild = (e) => {
    if (e.key === "Enter" && childInput.trim()) {
      e.preventDefault();
      setForm({
        ...form,
        children: [...form.children, childInput.trim()],
      });
      setChildInput("");
    }
  };

  const removeChild = (index) => {
    setForm({
      ...form,
      children: form.children.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("CREATE PARENT:", form);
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
          <h1>Create Parent</h1>
          <p>Parent account and student linking</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* PARENT DETAILS */}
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
              <input
                name="password"
                type="password"
                placeholder="Password"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* CHILD ASSIGNMENT */}
          <div className="form-section">
            <h3>Children</h3>

            <input
              placeholder="Enter Student ID and press Enter"
              value={childInput}
              onChange={(e) => setChildInput(e.target.value)}
              onKeyDown={addChild}
            />

            {form.children.length > 0 && (
              <div className="chip-list">
                {form.children.map((child, index) => (
                  <span key={index} className="chip">
                    {child}
                    <button
                      type="button"
                      onClick={() => removeChild(index)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ACTION */}
          <div className="form-actions">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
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
    