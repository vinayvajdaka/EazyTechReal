  import { useEffect, useState, useContext, useMemo } from "react";
  import { useParams, useNavigate } from "react-router-dom";
  import { toast } from "react-toastify";
  import AppContext from "../../context/Appcontext";
  import "../../Styles/admin/CreateUserForm.css";

  const UpdateUser = () => {
    const { id } = useParams();
    const currentUserId = id;

    const navigate = useNavigate();

    const {
      getUserById,
      updateUser,
      getStandards,
      getAllBatches,
      getSubjects,
      getAllUsers,
    } = useContext(AppContext);

    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState("");

    const [standards, setStandards] = useState([]);
    const [batches, setBatches] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);

    const [selectedStandard, setSelectedStandard] = useState("");

    const [form, setForm] = useState({
      first_name: "",
      last_name: "",
      username: "",
      email: "",
      phone: "",

      // student
      standard_id: "",
      batch_id: "",

      // teacher
      assigned_standards: [],
      assigned_subjects: [],

      // parent
      children: [],
    });

    /* ================= LOAD USER + MASTER DATA ================= */
    useEffect(() => {
      loadAll();
    }, []);

    const loadAll = async () => {
      setLoading(true);

      const userRes = await getUserById(id);
      if (!userRes.success) {
        toast.error("Failed to load user");
        navigate("/admin/users");
        return;
      }

      const u = userRes.user;
      setRole(u.role);

      setForm({
        first_name: u.first_name || "",
        last_name: u.last_name || "",
        username: u.username || "",
        email: u.email || "",
        phone: u.phone || "",

        standard_id: u.standard_id || "",
        batch_id: u.batch_id || "",

        assigned_standards: u.assigned_standards || [],
        assigned_subjects: u.assigned_subjects || [],

        children: u.children || [],
      });

      const s = await getStandards();
      if (s.success) setStandards(s.standards);

      const b = await getAllBatches();
      if (b.success) setBatches(b.batches);

      const sub = await getSubjects();
      if (sub.success) setSubjects(sub.subjects);

      const users = await getAllUsers();
      if (users.success) setStudents(users.users);

      setSelectedStandard(u.standard_id || "");
      setLoading(false);
    };

    /* ================= FILTERS ================= */

    // student batches
    const filteredBatches = batches.filter(
      (b) => b.standard_id?._id === form.standard_id && b.is_active
    );

    /* SUBJECTS ASSIGNED TO OTHER TEACHERS */
  const subjectAssignedToOtherTeachers = useMemo(() => {
    const set = new Set();

    students.forEach((u) => {
      if (u.role === "teacher" && u._id !== currentUserId) {
        u.assigned_subjects?.forEach((sid) => set.add(sid));
      }
    });

    return set;
  }, [students, currentUserId]);


    // teacher subjects
  const filteredSubjects = useMemo(() => {
    if (!form.assigned_standards.length) return [];

    return subjects.filter((s) => {
      if (!s.standard_id) return false;

      const belongsToSelectedStandard =
        form.assigned_standards.includes(s.standard_id._id);

      const alreadyAssignedToOtherTeacher =
        subjectAssignedToOtherTeachers.has(s._id);

      const alreadyAssignedToThisTeacher =
        form.assigned_subjects.includes(s._id);

      return (
        belongsToSelectedStandard &&
        (!alreadyAssignedToOtherTeacher || alreadyAssignedToThisTeacher)
      );
    });
  }, [
    subjects,
    form.assigned_standards,
    form.assigned_subjects,
    subjectAssignedToOtherTeachers,
  ]);


    // parent eligible students
    const eligibleStudents = students.filter(
      (u) =>
        u.role === "student" &&
        u.status === "active" &&
        u.standard_id === selectedStandard &&
        !students.some(
          (p) => p.role === "parent" && p.children?.includes(u._id)
        )
    );
    

    /* ================= HANDLERS ================= */

    const handleChange = (e) => {
      const { name, value } = e.target;
      setForm({ ...form, [name]: value });
    };

    const addStandard = (id) => {
      if (!form.assigned_standards.includes(id)) {
        setForm({
          ...form,
          assigned_standards: [...form.assigned_standards, id],
        });
      }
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
      if (!form.assigned_subjects.includes(id)) {
        setForm({
          ...form,
          assigned_subjects: [...form.assigned_subjects, id],
        });
      }
    };

    const removeSubject = (id) => {
      setForm({
        ...form,
        assigned_subjects: form.assigned_subjects.filter((x) => x !== id),
      });
    };

    const addChild = (id) => {
      if (!form.children.includes(id)) {
        setForm({ ...form, children: [...form.children, id] });
      }
    };

    const removeChild = (id) => {
      setForm({
        ...form,
        children: form.children.filter((x) => x !== id),
      });
    };

    /* ================= SUBMIT ================= */

    const handleSubmit = async (e) => {
      e.preventDefault();

      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        username: form.username.trim(),
        email: form.email || null,
        phone: form.phone || null,
      };

      if (role === "student") {
        payload.standard_id = form.standard_id;
        payload.batch_id = form.batch_id || null;
      }

      if (role === "teacher") {
        payload.assigned_standards = form.assigned_standards;
        payload.assigned_subjects = form.assigned_subjects;
      }

      if (role === "parent") {
        payload.children = form.children;
      }

      const res = await updateUser(id, payload);

      if (res.success) {
        toast.success("User updated successfully");
        navigate("/admin/users");
      } else {
        toast.error(res.message || "Update failed");
      }
    };

    if (loading) return <p className="loading-text">Loading...</p>;

    /* ================= UI ================= */
    return (
      <div className="create-user-page">
        <div className="create-user-card">
          <div className="form-header">
            <h1>Update {role}</h1>
            <p>Edit account & academic details</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* BASIC */}
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-grid">
                <input name="first_name" placeholder="FirstName" value={form.first_name} onChange={handleChange} />
                <input name="last_name" placeholder="LastName" value={form.last_name} onChange={handleChange} />
                <input name="username" placeholder="UserName" value={form.username} onChange={handleChange} required />
                <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
                <input name="phone" placeholder="Phone No" value={form.phone} onChange={handleChange} />
              </div>
            </div>

            {/* STUDENT */}
            {role === "student" && (
              <div className="form-section">
                <h3>Class Assignment</h3>
                <div className="form-grid">
                  <select
                    name="standard_id"
                    value={form.standard_id}
                    onChange={handleChange}
                  >
                    <option value="">Select Standard</option>
                    {standards.map((s) => (
                      <option key={s._id} value={s._id}>{s.name}</option>
                    ))}
                  </select>

                  <select
                    name="batch_id"
                    value={form.batch_id}
                    onChange={handleChange}
                    disabled={!form.standard_id}
                  >
                    <option value="">Select Batch</option>
                    {filteredBatches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* TEACHER */}
            {role === "teacher" && (
              <>
                <div className="form-section">
                  <h3>Assigned Standards</h3>
                  <select className="demo" onChange={(e) => addStandard(e.target.value)}>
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

                <div className="form-section">
                  <h3>Assigned Subjects</h3>
                  <select onChange={(e) => addSubject(e.target.value)}>
                    <option value="">Select Subject</option>
                    {filteredSubjects.map((s) => (
                      <option key={s._id} value={s._id}>{s.name}</option>
                    ))}
                  </select>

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
              </>
            )}

            {/* PARENT */}
          {role === "parent" && (
    <div className="form-section">
      <h3>Assign Children</h3>

      <div className="form-grid">
        <select
          value={selectedStandard}
          onChange={(e) => setSelectedStandard(e.target.value)}
        >
          <option value="">Select Standard</option>
          {standards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          disabled={!selectedStandard}
          onChange={(e) => addChild(e.target.value)}
        >
          <option value="">
            {selectedStandard ? "Select Student" : "Select standard first"}
          </option>
          {eligibleStudents.map((s) => (
            <option key={s._id} value={s._id}>
              {s.first_name} {s.last_name}
            </option>
          ))}
        </select>
      </div>

      <div className="chip-list">
        {form.children.map((id) => {
          const s = students.find((x) => x._id === id);
          return (
            <span key={id} className="chip">
              {s?.first_name} {s?.last_name}
              <button type="button" onClick={() => removeChild(id)}>
                ×
              </button>
            </span>
          );
        })}
      </div>
    </div>
  )}


            <div className="form-actions">
              <button className="submit-btn">Update User</button>
              <button type="button" className="secondary-btn" onClick={() => navigate("/admin/users")}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  export default UpdateUser;
