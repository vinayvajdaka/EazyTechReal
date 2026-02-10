import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/Fees.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Fees = () => {
  const navigate = useNavigate();

  const {
    getAdminFeesStructure,
  } = useContext(AppContext);

  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD FEES STRUCTURE ================= */
  useEffect(() => {
    loadFeesStructure();
  }, []);

  const loadFeesStructure = async () => {
    setLoading(true);

    const res = await getAdminFeesStructure();

    if (res?.success) {
      setFees(res.data || []);
    } else {
      toast.error("Failed to load fees structure");
    }

    setLoading(false);
  };

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = () => {
    if (!fees.length) return;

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
    doc.text("Fees Structure Report", pageWidth - 14, 18, {
      align: "right",
    });

    /* META */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);

    /* TABLE */
    const rows = fees.map((f) => [
      f.standard_id?.name || "Not Assigned",
      `INR ${f.total_amount}`,
      f.status || "active",
    ]);

    autoTable(doc, {
      startY: 46,
      head: [["Standard", "Amount", "Status"]],
      body: rows,
      theme: "grid",
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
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

    doc.save(`Fees_Structure_${today}.pdf`);
  };

  return (
    <div className="fees-page">
      {/* ================= HEADER ================= */}
      <div className="fees-header">
        <div>
          <h1>Fees Structure</h1>
          <p>Standard wise fees management</p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {fees.length > 0 && (
            <button
              className="secondary-btn"
              onClick={handleDownloadPDF}
            >
              Download PDF
            </button>
          )}

          <button
            className="primary-btn"
            onClick={() => navigate("/admin/fees/create")}
          >
            + Create Fees Structure
          </button>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="fees-table">
        {loading ? (
          <div className="loader-wrap">
            <div className="loader" />
          </div>
        ) : fees.length === 0 ? (
          <p className="no-data">No fees structure found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Standard</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {fees.map((f) => (
                <tr
                  key={f._id}
                  className="clickable-row"
                  onClick={() =>
                    navigate(`/admin/fees/${f._id}/students`)
                  }
                >
                  <td>
                    {f.standard_id?.name || (
                      <span className="muted">Not Assigned</span>
                    )}
                  </td>

                  <td>₹ {f.total_amount}</td>

                  <td>
                    <span className={`status ${f.status || "active"}`}>
                      {f.status || "active"}
                    </span>
                  </td>

                  <td className="actions">
                    <button
                      className="link-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/fees/edit/${f._id}`);
                      }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Fees;