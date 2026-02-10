import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/StudentFeesDetails.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const StudentFeeDetails = () => {
  const { studentFeeId } = useParams();
  const navigate = useNavigate();

  const { getStudentFeeDetailsAdmin } = useContext(AppContext);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetails();
  }, []);

  const loadDetails = async () => {
    const res = await getStudentFeeDetailsAdmin(studentFeeId);

    if (res?.success) {
      setData(res.data);
    } else {
      toast.error("Failed to load student fee details");
      navigate(-1);
    }

    setLoading(false);
  };

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = () => {
    if (!data) return;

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
    doc.text("Student Fees Report", pageWidth - 14, 18, {
      align: "right",
    });

    /* META */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Student: ${data.student_name}`, 14, 44);
    doc.text(`Standard: ${data.standard}`, 14, 50);

    /* TABLE */
    autoTable(doc, {
      startY: 60,
      head: [["Field", "Value"]],
      body: [
        ["Total Fees", `INR ${data.total_amount}`],
        ["Paid Amount", `INR ${data.paid_amount}`],
        ["Pending Amount", `INR ${data.pending_amount}`],
        ["Status", data.status.toUpperCase()],
      ],
      theme: "grid",
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
      },
      styles: {
        fontSize: 10,
        cellPadding: 6,
      },
      columnStyles: {
        0: { cellWidth: 60 },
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

    doc.save(`Student_Fees_${data.student_name}_${today}.pdf`);
  };

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        {/* HEADER */}
        <div className="profile-header">
          <h1>{data.student_name}</h1>
          <span className="role">{data.standard}</span>
        </div>

        {/* SECTION */}
        <h3 className="section-title">Fee Information</h3>

        {/* INFO GRID */}
        <div className="info-grid">
          <div className="info-box">
            <label>Total Fees</label>
            <p>₹ {data.total_amount}</p>
          </div>

          <div className="info-box success">
            <label>Paid</label>
            <p>₹ {data.paid_amount}</p>
          </div>

          <div className="info-box warning">
            <label>Pending</label>
            <p>₹ {data.pending_amount}</p>
          </div>

          <div className="info-box status-box">
            <label>Status</label>
            <span className={`status ${data.status}`}>
              {data.status}
            </span>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="profile-actions">
          <button
            className="secondary-btn"
            onClick={() => navigate(-1)}
          >
            Back
          </button>

          <button
            className="secondary-btn"
            onClick={handleDownloadPDF}
          >
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentFeeDetails;