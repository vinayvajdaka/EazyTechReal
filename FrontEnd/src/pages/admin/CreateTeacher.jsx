import { useState } from "react";
import { motion } from "framer-motion";
import "../../Styles/admin/CreateUserForm.css";

const CreateTeacher = () => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    standards: [],
    subjects: [],
  });

  const [standardInput, setStandardInput] = useState("");
  const [subjectInput, setSubjectInput] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addStandard = (e) => {
    if (e.key === "Enter" && standardInput.trim()) {
      e.preventDefault();
      setForm({
        ...form,
        standards: [...form.standards, standardInput.trim()],
      });
      setStandardInput("");
    }
  };

  const addSubject = (e) => {
    if (e.key === "Enter" && subjectInput.trim()) {
      e.preventDefault();
      setForm({
        ...form,
        subjects: [...form.subjects, subjectInput.trim()],
      });
      setSubjectInput("");
    }
  };

  const removeItem = (type, index) => {
    setForm({
      ...form,
      [type]: form[type].filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("CREATE TEACHER:", form);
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
          <h1>Create Teacher</h1>
          <p>Teacher account and academic assignment</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* TEACHER DETAILS */}
          <div className="form-section">
            <h3>Teacher Details</h3>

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

          {/* ASSIGNED STANDARDS */}
          <div className="form-section">
            <h3>Assigned Standards</h3>

            <input
              placeholder="Enter standard and press Enter (e.g. 10th)"
              value={standardInput}
              onChange={(e) => setStandardInput(e.target.value)}
              onKeyDown={addStandard}
            />

            {form.standards.length > 0 && (
              <div className="chip-list">
                {form.standards.map((std, index) => (
                  <span key={index} className="chip">
                    {std}
                    <button
                      type="button"
                      onClick={() => removeItem("standards", index)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ASSIGNED SUBJECTS */}
          <div className="form-section">
            <h3>Assigned Subjects</h3>

            <input
              placeholder="Enter subject and press Enter (e.g. Maths)"
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              onKeyDown={addSubject}
            />

            {form.subjects.length > 0 && (
              <div className="chip-list">
                {form.subjects.map((sub, index) => (
                  <span key={index} className="chip">
                    {sub}
                    <button
                      type="button"
                      onClick={() => removeItem("subjects", index)}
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
              Create Teacher
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateTeacher;
