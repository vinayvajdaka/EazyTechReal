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

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!window.confirm("Update profile?")) return;

    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    if (avatar) formData.append("avatar", avatar);

    setLoading(true);
    const res = await updateMyProfile(formData);
    setLoading(false);

    if (res.success) {
      toast.success("Profile updated");
      navigate("/admin/profile");
    } else {
      toast.error(res.message);
    }
  };

  if (!admin) return null;

  return (
    <div className="admin-edit-page">
      <form className="edit-card" onSubmit={handleSubmit}>
        <h2>Edit Profile</h2>

        <div className="avatar-box">
          <div className="avatar-circle">
            {preview ? (
              <img src={preview} />
            ) : admin.avatar ? (
              <img src={`http://localhost:2000${admin.avatar}`} />
            ) : (
              <span>{admin.first_name?.[0]}</span>
            )}
          </div>

          <label className="upload-btn">
            Upload Avatar
            <input type="file" hidden accept="image/*" onChange={handleAvatar} />
          </label>
        </div>

        <input name="first_name" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} />
        <input name="last_name" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} />
        <input name="phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
        <input name="address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
        <input type="date" name="dob" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} />

        <div className="actions">
          <button type="button" onClick={() => navigate(-1)}>Cancel</button>
          <button disabled={loading}>{loading ? "Updating..." : "Update"}</button>
        </div>
      </form>
    </div>
  );
}
