import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/InboxDetails.css";

const ForgotDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getForgotRequestById,
    resetUserPassword,
    getInboxPendingCount,
  } = useContext(AppContext);

  const [item, setItem] = useState(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const res = await getForgotRequestById(id);
    if (!res?.success) {
      toast.error("Failed to load request");
      return;
    }
    setItem(res.request);
  };

  const handleReset = async () => {
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    const res = await resetUserPassword(item._id, password);
    if (res?.success) {
      toast.success("Password reset & email sent");
      getInboxPendingCount(); // 🔥 badge update
      navigate("/admin/inbox");
    } else {
      toast.error(res.message || "Failed");
    }

    setLoading(false);
  };

  if (!item) return null;

  const user = item.user_id;

  return (
    <div className="inbox-details-page">
      <div className="inbox-details-card">

        {/* HEADER */}
        <div className="details-top">
          <div>
            <h2>Forgot Password Request</h2>
            <p className="muted">User requested password reset</p>
          </div>

          <span className={`status-pill ${item.status}`}>
            {item.status}
          </span>
        </div>

        {/* USER INFO */}
        <div className="details-body">
          <label>User Details</label>

          <div className="info-row">
            <span>Name : </span>
            <b>
              {user?.first_name} {user?.last_name}
            </b>
          </div>

          <div className="info-row">
            <span>Username : </span>
            <b>{user?.username}</b>
          </div>

          <div className="info-row">
            <span>Email : </span>
            <b>{item.email}</b>
          </div>

          <div className="info-row">
            <span>Role : </span>
            <b className="capitalize">{item.role}</b>
          </div>
        </div>

        {/* RESET PASSWORD */}
        {item.status === "pending" && (
          <div className="details-body">
            <label>New Password</label>

            <input
              type="text"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        )}

        {/* ACTIONS */}
        <div className="details-actions">
          {item.status === "pending" && (
            <button
              className="primary-btn"
              onClick={handleReset}
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          )}

          <button
            className="secondary-btn"
            onClick={() => navigate("/admin/inbox")}
          >
            Back
          </button>
        </div>

      </div>
    </div>
  );
};

export default ForgotDetails;