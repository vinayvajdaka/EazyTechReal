import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/InboxDetails.css";

const InboxDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getInquiryById,
    updateInquiryStatus,
    deleteInquiry,
    getInboxPendingCount,
  } = useContext(AppContext);

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItem();
  }, []);

  const loadItem = async () => {
    setLoading(true);

    const res = await getInquiryById(id);
    if (!res?.success) {
      toast.error(res?.message || "Failed to load");
      return;
    }

    setItem(res.inquiry);
    setLoading(false);
  };

  const handleResolve = async () => {
    const nextStatus = item.status === "pending" ? "resolved" : "pending";

    if (!window.confirm(`Mark as ${nextStatus}?`)) return;

    const res = await updateInquiryStatus(item._id, nextStatus);

    if (res?.success) {
      toast.success(`Marked as ${nextStatus}`);
      setItem({ ...item, status: nextStatus });
      getInboxPendingCount()
      navigate("/admin/inbox")
    } else {
      toast.error(res?.message || "Failed");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this message permanently?")) return;

    const res = await deleteInquiry(item._id);

    if (res?.success) {
      toast.success("Deleted successfully");
      navigate("/admin/inbox");
    } else {
      toast.error(res?.message || "Delete failed");
    }
  };

  if (loading) {
    return <div className="round-loader" />;
  }

  if (!item) return null;

  return (
    <div className="inbox-details-page">
      <motion.div
        className="inbox-details-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {/* HEADER */}
        <div className="details-top">
          <div className="sender-info">
            <h2>{item.name || "User Message"}</h2>
            <p className="muted">{item.email}</p>
          </div>

          <span className={`status-pill ${item.status}`}>
            {item.status}
          </span>
        </div>

        {/* MESSAGE */}
        <div className="details-body">
          <label>Message</label>
          <div className="message-box">
            {item.message}
          </div>
        </div>

        {/* ACTIONS */}
        <div className="details-actions">
          <button className="primary-btn" onClick={handleResolve}>
            {item.status === "pending" ? "Mark Resolved" : "Mark Pending"}
          </button>

          <button className="danger-btn" onClick={handleDelete}>
            Delete
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/admin/inbox")}
          >
            Back
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default InboxDetails;
