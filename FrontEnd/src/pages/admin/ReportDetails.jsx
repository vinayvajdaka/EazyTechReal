import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/ReportDetails.css";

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

  /* ================= LOAD REPORT ================= */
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

  /* ================= UPDATE ================= */
  const handleUpdate = async () => {
    const res = await updateReport(id, {
      status,
      admin_response: response,
    });

    if (res?.success) {
      toast.success("Report updated");
      loadReport();
      getInboxPendingCount()
      navigate("/admin/inbox")
    } else {
      toast.error(res.message);
    }
  };

  /* ================= DELETE ================= */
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

  if (loading || !report) {
    return <div className="report-loader">Loading report...</div>;
  }

  return (
    <div className="report-details-page">
      {/* HEADER */}
      <div className="report-header">
        <h1>{report.title}</h1>
        <span className={`status ${report.status}`}>
          {report.status}
        </span>
      </div>

      {/* META */}
      <div className="report-meta">
        <p>
          <strong>From:</strong>{" "}
          {report.sender_id?.first_name}{" "}
          {report.sender_id?.last_name}
        </p>
        <p>
          <strong>Role:</strong>{" "}
          <span className="capitalize">{report.sender_role}</span>
        </p>
        <p>
          <strong>Type:</strong>{" "}
          <span className="capitalize">{report.type}</span>
        </p>
        <p>
          <strong>Date:</strong>{" "}
          {new Date(report.createdAt).toLocaleString()}
        </p>
      </div>

      {/* MESSAGE */}
      <div className="report-card">
        <h3>User Message</h3>
        <p>{report.message}</p>
      </div>

      {/* ADMIN RESPONSE */}
      <div className="report-card">
        <h3>Admin Response</h3>

        <textarea
          placeholder="Write response to user..."
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          rows={5}
        />

        <div className="report-actions">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <button className="primary-btn" onClick={handleUpdate}>
            Save Changes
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
      </div>
    </div>
  );
};

export default ReportDetails;