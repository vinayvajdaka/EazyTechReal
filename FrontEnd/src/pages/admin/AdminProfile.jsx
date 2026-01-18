import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AdminProfile.css";

export default function AdminProfile() {
  const { admin, logout } = useContext(AppContext);
  const navigate = useNavigate();

  if (!admin) return null;

  return (
    <div className="admin-profile-page">
      <div className="profile-card">

        {/* AVATAR */}
        <div className="profile-avatar">
           
          {admin.avatar ? (
         <img
              src={`http://localhost:2000${admin.avatar}`}
              alt="avatar"
            />
          ) : (
            <span>{admin.first_name?.[0]}</span>
          )}
        </div>

        <h2>{admin.first_name} {admin.last_name}</h2>
        <p className="username">@{admin.username}</p>

        <div className="tags">
          <span className="tag">ADMIN</span>
          <span className={`tag ${admin.status}`}>
            {admin.status}
          </span>
        </div>

        <div className="divider" />

        <div className="details">
          <Detail label="Phone" value={admin.phone} />
          <Detail label="Address" value={admin.address} />
          <Detail label="DOB" value={admin.dob?.slice(0, 10)} />
          <Detail label="Pincode" value={admin.pincode} />
        </div>

        <div className="actions">
          <button onClick={() => navigate("/admin/profile/edit")}>
            Edit Profile
          </button>
          <button className="logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail">
      <span>{label}</span>
      <p>{value || "-"}</p>
    </div>
  );
}
