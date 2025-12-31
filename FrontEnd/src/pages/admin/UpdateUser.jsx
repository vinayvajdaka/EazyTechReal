import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUserForm.css";

const UpdateUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { getUserById, updateUser } = useContext(AppContext);

  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    phone: "",
  });

  const [role, setRole] = useState("");

  /* ================= FETCH USER ================= */
  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    setLoading(true);
    const res = await getUserById(id);

    if (!res.success) {
      toast.error(res.message || "Failed to load user");
      navigate("/admin/users");
      return;
    }

    const u = res.user;

    setForm({
      first_name: u.first_name || "",
      last_name: u.last_name || "",
      username: u.username || "",
      email: u.email || "",
      phone: u.phone || "",
    });

    setRole(u.role);
    setLoading(false);
  };

  /* ================= HANDLERS ================= */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim()) {
      toast.error("Username is required");
      return;
    }

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      email: form.email?.trim() || null,
      phone: form.phone?.trim() || null,
    };

    const res = await updateUser(id, payload);

    if (res.success) {
      toast.success("User updated successfully");
      navigate("/admin/users");
    } else {
      toast.error(res.message || "Update failed");
    }
  };

  if (loading) {
    return <p className="loading-text">Loading user...</p>;
  }

  /* ================= UI ================= */
  return (
    <div className="create-user-page">
      <div className="create-user-card">
        {/* HEADER */}
        <div className="form-header">
          <h1>Update {role.charAt(0).toUpperCase() + role.slice(1)}</h1>
          <p>Edit basic account details</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* BASIC DETAILS */}
          <div className="form-section">
            <h3>Basic Information</h3>

            <div className="form-grid">
              <div>
                <label>First Name</label>
                <input
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Last Name</label>
                <input
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Username</label>
                <input
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
                <small style={{ color: "#9ca3af" }}>
                  Must be unique
                </small>
              </div>

              <div>
                <label>Email</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Role</label>
                <input value={role} disabled />
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="form-actions">
            <button type="submit" className="submit-btn">
              Update User
            </button>

            <button
  type="button"
  className="secondary-btn"
  onClick={() => navigate("/admin/users")}
>
  Cancel
</button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateUser;
