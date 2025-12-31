import { useState, useEffect, useContext } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const CreateParent = () => {
  const navigate = useNavigate();
  const { getAllUsers, createUser } = useContext(AppContext);

  const [students, setStudents] = useState([]);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    password: "",
    children: [],
  });

  useEffect(() => {
    loadStudents();
  }, []);

  /* FETCH ONLY ELIGIBLE STUDENTS */
  const loadStudents = async () => {
    const res = await getAllUsers();

    if (!res.success) {
      toast.error("Failed to load students");
      return;
    }

    // ✅ students who are NOT already linked to any parent
    const eligibleStudents = res.users.filter(
      (u) =>
        u.role === "student" &&
        u.status === "active" &&
        !res.users.some(
          (p) =>
            p.role === "parent" &&
            p.children?.includes(u._id)
        )
    );

    setStudents(eligibleStudents);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addChild = (studentId) => {
    if (!form.children.includes(studentId)) {
      setForm({
        ...form,
        children: [...form.children, studentId],
      });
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

    const res = await createUser({
      ...form,
      role: "parent",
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
              <input name="first_name" placeholder="First Name" onChange={handleChange} required />
              <input name="last_name" placeholder="Last Name" onChange={handleChange} required />
              <input name="username" placeholder="Username" onChange={handleChange} required />
              <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
            </div>
          </div>

          {/* CHILD ASSIGNMENT */}
          <div className="form-section">
            <h3>Assign Children</h3>

            <select onChange={(e) => addChild(e.target.value)}>
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.first_name} {s.last_name} ({s.username})
                </option>
              ))}
            </select>

            {/* SELECTED CHILDREN */}
            <div className="chip-list">
              {form.children.map((id) => {
                const student = students.find((s) => s._id === id);
                return (
                  <span key={id} className="chip">
                    {student?.first_name} {student?.last_name}
                    <button type="button" onClick={() => removeChild(id)}>×</button>
                  </span>
                );
              })}
            </div>
          </div>

          {/* ACTION */}
          <div className="form-actions">
            <motion.button whileHover={{ scale: 1.03 }} className="submit-btn">
              Create Parent
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateParent;
