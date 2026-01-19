import { useState, useContext, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateTeacher = () => {
  const navigate = useNavigate();
  const {
    getStandards,
    getSubjects,
    getAllUsers,
    createUser,
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    confirm_password: "",
    assigned_standards: [],
    assigned_subjects: [],
  });

  /* LOAD DATA */
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await getStandards();
    const sub = await getSubjects();
    const users = await getAllUsers();

    if (s?.success) setStandards(s.standards);
    if (sub?.success) setSubjects(sub.subjects);

    if (users?.success) {
      setTeachers(users.users.filter((u) => u.role === "teacher"));
    }
  };

  /* ALL SUBJECTS ALREADY ASSIGNED TO ANY TEACHER */
  const assignedSubjectIds = useMemo(() => {
    const set = new Set();

    teachers.forEach((t) => {
      t.assigned_subjects?.forEach((id) => set.add(id));
    });

    return set;
  }, [teachers]);

  /* SUBJECTS BY SELECTED STANDARDS + NOT ASSIGNED */
  const filteredSubjects = useMemo(() => {
    if (!form.assigned_standards.length) return [];

    return subjects.filter(
      (sub) =>
        sub.standard_id &&
        form.assigned_standards.includes(sub.standard_id._id) &&
        !assignedSubjectIds.has(sub._id)
    );
  }, [subjects, form.assigned_standards, assignedSubjectIds]);

  /* HANDLERS */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addStandard = (id) => {
    if (!id || form.assigned_standards.includes(id)) return;

    setForm({
      ...form,
      assigned_standards: [...form.assigned_standards, id],
    });
  };

  const removeStandard = (id) => {
    setForm({
      ...form,
      assigned_standards: form.assigned_standards.filter((x) => x !== id),
      assigned_subjects: form.assigned_subjects.filter((sid) => {
        const sub = subjects.find((s) => s._id === sid);
        return sub?.standard_id?._id !== id;
      }),
    });
  };

  const addSubject = (id) => {
    if (!id || form.assigned_subjects.includes(id)) return;

    setForm({
      ...form,
      assigned_subjects: [...form.assigned_subjects, id],
    });
  };

  const removeSubject = (id) => {
    setForm({
      ...form,
      assigned_subjects: form.assigned_subjects.filter((x) => x !== id),
    });
  };

  /* SUBMIT */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.assigned_standards.length) {
      toast.error("Please assign at least one standard");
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
      role: "teacher",
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      password: form.password,
      assigned_standards: form.assigned_standards,
      assigned_subjects: form.assigned_subjects,
    });

    if (res?.success) {
      toast.success("Teacher created successfully");
      navigate("/admin/users");
    } else {
      toast.error(res?.message || "Failed to create teacher");
    }
  };

  return (
    <div className="create-user-page">
      <motion.div className="create-user-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="form-header">
          <h1>Create Teacher</h1>
          <p>Assign standards and unassigned subjects</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* BASIC DETAILS */}
          <div className="form-section">
            <h3>Teacher Details</h3>

            <div className="form-grid">
              <input name="first_name" placeholder="First Name" onChange={handleChange} required />
              <input name="last_name" placeholder="Last Name" onChange={handleChange} required />
              <input name="username" placeholder="Username" onChange={handleChange} required />
            </div>

            {/* PASSWORD */}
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

          {/* STANDARDS */}
          <div className="form-section">
            <h3>Assigned Standards</h3>

            <select onChange={(e) => addStandard(e.target.value)}>
              <option value="">Select Standard</option>
              {standards.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>

            <div className="chip-list">
              {form.assigned_standards.map((id) => {
                const s = standards.find((x) => x._id === id);
                return (
                  <span key={id} className="chip">
                    {s?.name}
                    <button type="button" onClick={() => removeStandard(id)}>×</button>
                  </span>
                );
              })}
            </div>
          </div>

          {/* SUBJECTS */}
          <div className="form-section">
            <h3>Assigned Subjects</h3>

            <select
              disabled={!form.assigned_standards.length}
              onChange={(e) => addSubject(e.target.value)}
            >
              <option value="">Select Subject</option>
              {filteredSubjects.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>

            {!form.assigned_standards.length && (
              <div className="helper-text">Select standard first</div>
            )}

            {form.assigned_standards.length && filteredSubjects.length === 0 && (
              <div className="helper-text">All subjects already assigned</div>
            )}

            <div className="chip-list">
              {form.assigned_subjects.map((id) => {
                const sub = subjects.find((x) => x._id === id);
                return (
                  <span key={id} className="chip">
                    {sub?.name}
                    <button type="button" onClick={() => removeSubject(id)}>×</button>
                  </span>
                );
              })}
            </div>
          </div>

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
