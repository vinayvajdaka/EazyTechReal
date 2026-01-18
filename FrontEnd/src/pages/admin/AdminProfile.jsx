import { useContext } from "react";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AdminProfile.css";

export default function AdminProfile() {
  const { admin, logout } = useContext(AppContext);

  if (!admin) return null;

  return (
    <div className="admin-profile-page">
      {/* PAGE HEADER */}
      <div className="page-header">
        <h1>Profile</h1>
        <p>Account information</p>
      </div>

      {/* PROFILE TOP */}
      <div className="profile-top">
        <div className="avatar-minimal">
          {admin.first_name?.[0]}
        </div>

        <div className="profile-meta">
          <h2>
            {admin.first_name} {admin.last_name}
          </h2>
          <span className="username">@{admin.username}</span>

          <div className="meta-tags">
            <span className="tag role">ADMIN</span>
            <span className="tag status">{admin.status}</span>
          </div>
        </div>
      </div>

      <div className="divider" />

      {/* DETAILS */}
      <div className="profile-details">
        <Detail label="Phone" value={admin.phone} />
        <Detail label="Address" value={admin.address} />
        <Detail label="Date of Birth" value={admin.dob?.slice(0, 10)} />
        <Detail label="Pincode" value={admin.pincode} />
      </div>

      <div className="divider" />

      {/* ACTIONS */}
      <div className="profile-actions">
        <button className="btn edit">Edit Profile</button>
        <button className="btn logout" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <p>{value || "-"}</p>
    </div>
  );
}
