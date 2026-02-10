// src/pages/admin/ReportDetails.jsx

import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/ReportDetails.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ReportDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getAllReports,
    updateReport,
    deleteReport,
    getInboxPendingCount,
  } = useContext(AppContext);

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState("pending");
  const [response, setResponse] = useState("");

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    setLoading(true);
    const res = await getAllReports();

    if (res?.success) {
      const found = res.reports.find((r) => r._id === id);
      if (!found) {
        toast.error("Report not found");
        navigate(-1);
        return;
      }
      setReport(found);
      setStatus(found.status);
      setResponse(found.admin_response || "");
    } else {
      toast.error("Failed to load report");
    }
    setLoading(false);
  };

  const handleUpdate = async () => {
    const res = await updateReport(id, {
      status,
      admin_response: response,
    });

    if (res?.success) {
      toast.success("Report updated");
      getInboxPendingCount();
      navigate("/admin/inbox");
    } else {
      toast.error(res.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this report permanently?")) return;

    const res = await deleteReport(id);
    if (res?.success) {
      toast.success("Report deleted");
      navigate("/admin/inbox");
    } else {
      toast.error(res.message);
    }
  };

  const handleDownloadPDF = () => {
    if (!report) return;
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);
    doc.setFontSize(10);
    doc.text("Report Details Report", pageWidth - 14, 18, { align: "right" });

    doc.setTextColor(55, 65, 81);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Status: ${report.status.toUpperCase()}`, 14, 44);

    autoTable(doc, {
      startY: 54,
      head: [["Field", "Value"]],
      body: [
        ["Title", report.title],
        [
          "From",
          `${report.sender_id?.first_name || ""} ${report.sender_id?.last_name || ""}`,
        ],
        ["Role", report.sender_role],
        ["Type", report.type],
        ["Created", new Date(report.createdAt).toLocaleString()],
      ],
      theme: "grid",
      headStyles: { fillColor: [99, 102, 241] },
    });

    doc.save(`Report_${today}.pdf`);
  };

  if (loading || !report) {
    return <div className="report-loader">Loading report...</div>;
  }

  return (
    <div className="report-details-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>   
      <div className="report-header">
         
        <h1>{report.title}</h1>
        <span className={`status ${report.status}`}>{report.status}</span>
        <button className="primary-btn" onClick={handleDownloadPDF}>
          Download PDF
        </button>
      </div>

      <div className="report-meta">
        <p><strong>From:</strong> {report.sender_id?.first_name} {report.sender_id?.last_name}</p>
        <p><strong>Role:</strong> <span className="capitalize">{report.sender_role}</span></p>
        <p><strong>Type:</strong> <span className="capitalize">{report.type}</span></p>
        <p><strong>Date:</strong> {new Date(report.createdAt).toLocaleString()}</p>
      </div>

      <div className="report-card">
        <h3>User Message</h3>
        <p>{report.message}</p>
      </div>

      <div className="report-card">
        <h3>Admin Response</h3>

        <textarea
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          rows={5}
        />

        <div className="report-actions">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <button className="primary-btn" onClick={handleUpdate}>
            Save Changes
          </button>

          <button className="info-danger-btn" onClick={handleDelete}>
            Delete
          </button>

          
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;