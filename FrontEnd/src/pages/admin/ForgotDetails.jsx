// src/pages/admin/ForgotDetails.jsx

import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/InboxDetails.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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
      getInboxPendingCount();
      navigate("/admin/inbox");
    } else {
      toast.error(res.message || "Failed");
    }

    setLoading(false);
  };

  /* ================= PDF DOWNLOAD ================= */
  const handleDownloadPDF = () => {
    if (!item) return;

    const user = item.user_id;
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    /* HEADER */
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);

    doc.setFontSize(10);
    doc.text("Forgot Password Request", pageWidth - 14, 18, {
      align: "right",
    });

    /* META */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Status: ${item.status.toUpperCase()}`, 14, 44);

    /* DETAILS TABLE */
    autoTable(doc, {
      startY: 54,
      head: [["Field", "Value"]],
      body: [
        [
          "Name",
          `${user?.first_name || ""} ${user?.last_name || ""}`,
        ],
        ["Username", user?.username || "-"],
        ["Email", item.email || "-"],
        ["Role", item.role],
        ["Requested At", new Date(item.createdAt).toLocaleString()],
      ],
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 4,
        textColor: [31, 41, 55],
      },
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 45 },
      },
    });

    /* FOOTER */
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth / 2,
        290,
        { align: "center" }
      );
    }

    doc.save(`Forgot_Password_${user?.username || "User"}_${today}.pdf`);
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
           <button className="primary-btn" onClick={handleDownloadPDF}>
            Download PDF
          </button>

        </div>

        {/* USER INFO */}
        <div className="details-body">
          <label>User Details</label>

          <div className="info-row">
            <span>Name :</span>
            <b>{user?.first_name} {user?.last_name}</b>
          </div>

          <div className="info-row">
            <span>Username :</span>
            <b>{user?.username}</b>
          </div>

          <div className="info-row">
            <span>Email :</span>
            <b>{item.email}</b>
          </div>

          <div className="info-row">
            <span>Role :</span>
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