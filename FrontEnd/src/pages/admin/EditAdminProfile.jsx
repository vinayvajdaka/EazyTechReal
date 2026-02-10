import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AdminProfileEdit.css";

export default function EditAdminProfile() {
  const { admin, updateMyProfile } = useContext(AppContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    address: "",
    dob: "",
  });

  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (!admin) return;
    setForm({
      first_name: admin.first_name || "",
      last_name: admin.last_name || "",
      phone: admin.phone || "",
      address: admin.address || "",
      dob: admin.dob ? admin.dob.slice(0, 10) : "",
    });
  }, [admin]);

  /* ================= AVATAR ================= */
  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 📱 Phone validation (India)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(form.phone)) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }

    if (!window.confirm("Update profile?")) return;

    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    if (avatar) formData.append("avatar", avatar);

    setLoading(true);
    const res = await updateMyProfile(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Profile updated successfully");
      navigate("/admin/profile");
    } else {
      toast.error(res.message || "Update failed");
    }
  };

  if (!admin) return null;

  return (
    <div className="admin-edit-wrapper">
      <form className="admin-edit-card" onSubmit={handleSubmit}>
        <h2 className="edit-title">Edit Profile</h2>
        <p className="edit-subtitle">Update your personal details</p>

        {/* AVATAR */}
        <div className="edit-avatar-section">
          <div className="edit-avatar">
            {preview ? (
              <img src={preview} alt="avatar" />
            ) : admin.avatar ? (
              <img src={`http://localhost:2000${admin.avatar}`} alt="avatar" />
            ) : (
              <span>{admin.first_name?.[0]}</span>
            )}
          </div>

          <label className="edit-upload-btn">
            Upload Avatar
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleAvatar}
            />
          </label>
        </div>

        {/* FORM */}
        <div className="edit-form-grid">
          <Input
            label="First Name"
            value={form.first_name}
            onChange={(e) =>
              setForm({ ...form, first_name: e.target.value })
            }
          />

          <Input
            label="Last Name"
            value={form.last_name}
            onChange={(e) =>
              setForm({ ...form, last_name: e.target.value })
            }
          />

          {/* 📱 PHONE (digits only, max 10) */}
          <Input
            label="Phone"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              if (value.length <= 10) {
                setForm({ ...form, phone: value });
              }
            }}
          />

          <Input
            label="Address"
            value={form.address}
            onChange={(e) =>
              setForm({ ...form, address: e.target.value })
            }
          />

          {/* 🎂 DOB */}
          <Input
            label="Date of Birth"
            type="date"
            value={form.dob}
            onChange={(e) =>
              setForm({ ...form, dob: e.target.value })
            }
          />
        </div>

        {/* ACTIONS */}
        <div className="edit-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>

          <button className="btn-save" disabled={loading}>
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ================= INPUT ================= */
function Input({ label, ...props }) {
  return (
    <div className="edit-field">
      <label>{label}</label>
      <input {...props} />
    </div>
  );
}