// src/pages/admin/InboxDetails.jsx

import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/InboxDetails.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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
      setLoading(false);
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
      getInboxPendingCount();
      navigate("/admin/inbox");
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

  /* ================= PDF DOWNLOAD ================= */
  const handleDownloadPDF = () => {
    if (!item) return;

    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    /* HEADER */
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);

    doc.setFontSize(10);
    doc.text("Inquiry Details Report", pageWidth - 14, 18, { align: "right" });

    /* META INFO */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Status: ${item.status.toUpperCase()}`, 14, 44);

    /* DETAILS TABLE */
    autoTable(doc, {
      startY: 54,
      head: [["Field", "Value"]],
      body: [
        ["Name", item.name || "N/A"],
        ["Email", item.email || "N/A"],
        ["Status", item.status],
        ["Created At", new Date(item.createdAt).toLocaleString()],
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

    /* MESSAGE SECTION */
    const finalY = doc.lastAutoTable.finalY + 12;

    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text("Message", 14, finalY);

    autoTable(doc, {
      startY: finalY + 4,
      body: [[item.message || "-"]],
      theme: "grid",
      styles: {
        fontSize: 10,
        cellPadding: 6,
        textColor: [31, 41, 55],
      },
      columnStyles: {
        0: { cellWidth: pageWidth - 28 },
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

    doc.save(`Inquiry_${item.name || "User"}_${today}.pdf`);
  };

  if (loading) return <div className="round-loader" />;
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
          
              <button className="info-secondary-btn" onClick={handleDownloadPDF}>
            Download PDF
          </button>
        </div>

        {/* MESSAGE */}
        <div className="details-body">
          <label>Message</label>
          <div className="message-box">{item.message}</div>
        </div>

        {/* ACTIONS */}
        <div className="details-actions">
          <button className="info-primary-btn" onClick={handleResolve}>
            {item.status === "pending" ? "Mark Resolved" : "Mark Pending"}
          </button>

      

          <button className="info-danger-btn" onClick={handleDelete}>
            Delete
          </button>

          <button
            className="info-secondary-btn"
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