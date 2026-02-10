import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AdminProfile.css";

export default function AdminProfile() {
  const { admin, logout } = useContext(AppContext);
  const navigate = useNavigate();

  if (!admin) return null;

  return (
    <div className="admin-profile-wrapper">
      <div className="admin-profile-card">
        {/* AVATAR */}
        <div className="admin-avatar">
          {admin.avatar ? (
            <img
              src={`http://localhost:2000${admin.avatar}`}
              alt="avatar"
            />
          ) : (
            <span>{admin.first_name?.[0]}</span>
          )}
        </div>

        <h2 className="admin-name">
          {admin.first_name} {admin.last_name}
        </h2>
        <p className="admin-username">@{admin.username}</p>

        <div className="admin-tags">
          <span className="tag role">ADMIN</span>
          <span className={`tag status ${admin.status}`}>
            {admin.status}
          </span>
        </div>

        <div className="admin-divider" />

        <div className="admin-details">
          <Detail label="Phone" value={admin.phone} />
          <Detail label="Address" value={admin.address} />
          <Detail label="DOB" value={admin.dob?.slice(0, 10)} />
          <Detail label="Pincode" value={admin.pincode} />
        </div>

        <div className="admin-actions">
          <button
            className="btn-edit"
            onClick={() => navigate("/admin/profile/edit")}
          >
            Edit Profile
          </button>

          {/* 🔐 CHANGE PASSWORD */}
          <button
            className="profile-btn-secondary"
            onClick={() => navigate("/admin/profile/change-password")}
          >
            Change Password
          </button>

          <button className="btn-logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="admin-detail-row">
      <span>{label}</span>
      <p>{value || "-"}</p>
    </div>
  );
}