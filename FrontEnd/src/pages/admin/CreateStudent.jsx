import { useState } from "react";
import { motion } from "framer-motion";
import "../../Styles/admin/CreateUserForm.css";

const CreateStudent = () => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    standard: "",
    batch: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("CREATE STUDENT:", form);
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
          <p>Basic student account & class assignment</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* STUDENT DETAILS */}
          <div className="form-section">
            <h3>Student Details</h3>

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

          {/* CLASS ASSIGNMENT */}
          <div className="form-section">
            <h3>Class Assignment</h3>

            <div className="form-grid">
              <div className="select-wrapper">
                <select
                  name="standard"
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Standard</option>
                  <option value="10th">10th</option>
                  <option value="11th">11th</option>
                  <option value="12th">12th</option>
                </select>
              </div>

              <div className="select-wrapper">
                <select
                  name="batch"
                  onChange={handleChange}
                >
                  <option value="">Select Batch (optional)</option>
                  <option value="A">Batch A</option>
                  <option value="B">Batch B</option>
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
            >
              Create Student
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateStudent;
