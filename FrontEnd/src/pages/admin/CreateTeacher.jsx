import { useState, useContext, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateTeacher = () => {
  const navigate = useNavigate();
  const { getStandards, getSubjects, createUser } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    assigned_standards: [],
    assigned_subjects: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await getStandards();
    const sub = await getSubjects();

    if (s.success) setStandards(s.standards);
    if (sub.success) setSubjects(sub.subjects);
  };

  const addItem = (type, item) => {
    if (!form[type].includes(item._id)) {
      setForm({
        ...form,
        [type]: [...form[type], item._id],
      });
    }
  };

  const removeItem = (type, id) => {
    setForm({
      ...form,
      [type]: form[type].filter((x) => x !== id),
    });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await createUser({
      ...form,
      role: "teacher",
    });

    if (res.success) {
      toast.success("Teacher created successfully");
      navigate("/admin/users");
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="create-user-page">
      <motion.div className="create-user-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="form-header">
          <h1>Create Teacher</h1>
          <p>Teacher account and academic assignment</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* BASIC DETAILS */}
          <div className="form-section">
            <h3>Teacher Details</h3>
            <div className="form-grid">
              <input name="first_name" placeholder="First Name" onChange={handleChange} required />
              <input name="last_name" placeholder="Last Name" onChange={handleChange} required />
              <input name="username" placeholder="Username" onChange={handleChange} required />
              <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
            </div>
          </div>

          {/* ASSIGNED STANDARDS */}
          <div className="form-section">
            <h3>Assigned Standards</h3>

            <select onChange={(e) => addItem("assigned_standards", standards.find(s => s._id === e.target.value))}>
              <option value="">Select Standard</option>
              {standards.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>

            <div className="chip-list">
              {form.assigned_standards.map((id) => {
                const s = standards.find(x => x._id === id);
                return (
                  <span key={id} className="chip">
                    {s?.name}
                    <button type="button" onClick={() => removeItem("assigned_standards", id)}>×</button>
                  </span>
                );
              })}
            </div>
          </div>

          {/* ASSIGNED SUBJECTS */}
          <div className="form-section">
            <h3>Assigned Subjects</h3>

            <select onChange={(e) => addItem("assigned_subjects", subjects.find(s => s._id === e.target.value))}>
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>

            <div className="chip-list">
              {form.assigned_subjects.map((id) => {
                const sub = subjects.find(x => x._id === id);
                return (
                  <span key={id} className="chip">
                    {sub?.name}
                    <button type="button" onClick={() => removeItem("assigned_subjects", id)}>×</button>
                  </span>
                );
              })}
            </div>
          </div>

          {/* ACTION */}
          <div className="form-actions">
            <motion.button whileHover={{ scale: 1.03 }} className="submit-btn">
              Create Teacher
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateTeacher;
