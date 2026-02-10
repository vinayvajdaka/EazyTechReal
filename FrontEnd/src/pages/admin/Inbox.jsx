    import { useState, useEffect, useContext, useMemo } from "react";
    import { motion } from "framer-motion";
    import { useNavigate } from "react-router-dom";
    import AppContext from "../../context/Appcontext";
    import "../../Styles/admin/Inbox.css";
    import jsPDF from "jspdf";
    import autoTable from "jspdf-autotable";

    const Inbox = () => {
      const navigate = useNavigate();

      const {
        getAllInquiries,
        getAllReports,
        getAllForgotRequests
      } = useContext(AppContext);

      /* FILTER STATES */
      const [type, setType] = useState("all"); // all | inquiry | report
      const [status, setStatus] = useState("pending"); // pending | in_progress | resolved | all

      const [items, setItems] = useState([]);
      const [loading, setLoading] = useState(false);

      /* ================= FETCH DATA ================= */
      useEffect(() => {
        fetchData();
      }, [type]);

      const fetchData = async () => {
        setLoading(true);
        let data = [];

        try {

          /* ================= forgot Password ================= */
      if (type === "all" || type === "forgot") {
      const res = await getAllForgotRequests();
      if (res?.success && res.requests?.length) {
        data.push(
          ...res.requests.map((r) => ({
            ...r,
            __type: "forgot",
          }))
        );
      }
    }
          /* ================= INQUIRIES ================= */
          if (type === "all" || type === "inquiry") {
            const res = await getAllInquiries();

            if (res?.success && res.inquiries?.length) {
              data.push(
                ...res.inquiries.map((i) => ({
                  ...i,
                  __type: "inquiry",
                }))
              );
            }
          }

          /* ================= REPORTS ================= */
          if (type === "all" || type === "report") {
            const res = await getAllReports();

            if (res?.success && res.reports?.length) {
              data.push(
                ...res.reports.map((r) => ({
                  ...r,
                  __type: "report",
                }))
              );
            }
          }

          setItems(data);
        } catch (err) {
          console.error("Inbox fetch error:", err);
          setItems([]);
        } finally {
          setLoading(false);
        }
      };

    
     const downloadInboxPDF = (data) => {
  if (!data.length) return;

  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = doc.internal.pageSize.getWidth();
  const today = new Date().toLocaleDateString();

  /* ================= HEADER ================= */
  doc.setFillColor(15, 23, 42); // dark slate
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text("Jacky Group Tuition Classes", 14, 18);

  doc.setFontSize(10);
  doc.text("Inbox Summary Report", pageWidth - 14, 18, {
    align: "right",
  });

  /* ================= SUB INFO ================= */
  doc.setTextColor(55, 65, 81);
  doc.setFontSize(10);
  doc.text(`Date: ${today}`, 14, 38);
 const filterText =
  type === "all" && status === "all"
    ? "Showing: All Types & All Statuses"
    : type === "all"
    ? `Showing: All Types · ${status.replace("_", " ")}`
    : status === "all"
    ? `Showing: ${type.replace("_", " ")} · All Status`
    : `Showing: ${type.replace("_", " ")} · ${status.replace("_", " ")}`;

doc.text(filterText, 14, 44);
  /* ================= TABLE ================= */
  const tableData = data.map((item) => {
    const sender =
      item.__type === "report"
        ? `${item.sender_id?.first_name || ""} ${item.sender_id?.last_name || ""}`
        : item.__type === "forgot"
        ? item.user_id?.first_name
          ? `${item.user_id.first_name} ${item.user_id.last_name}`
          : item.identifier || item.email || item.username || "User"
        : item.name || item.email || "User";

    return [
      item.__type.toUpperCase(),
      sender,
      item.message || item.reason || item.title || "-",
      item.status.toUpperCase(),
      new Date(item.createdAt).toLocaleDateString(),
    ];
  });

  autoTable(doc, {
    startY: 52,
    head: [["Type", "Sender", "Message", "Status", "Date"]],
    body: tableData,
    theme: "grid",
    styles: {
      fontSize: 9,
      textColor: [31, 41, 55],
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [99, 102, 241],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [243, 244, 246],
    },
    columnStyles: {
      2: { cellWidth: 70 }, // message column
    },
  });

  /* ================= FOOTER ================= */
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

  doc.save(`Inbox_Report_${today}.pdf`);
};

      /* ================= STATUS FILTER ================= */
      const filteredItems = useMemo(() => {
        if (!items.length) return [];

        if (status === "all") return items;

        return items.filter((item) => item.status === status);
      }, [items, status]);

      /* ================= UI ================= */
      return (
        <div className="inbox-page">
          {/* HEADER */}
          <div className="inbox-header">
            <h1>Inbox</h1>
            <p>All inquiries & reports</p>
          </div>

          {/* FILTERS */}
          <div className="inbox-filters">
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="inquiry">Inquiry</option>
              <option value="report">Report</option>
              <option value="forgot">ForgotPassword Request</option>

            </select>
          
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="all">All Status</option>
            </select>
           <button
  className="download-btn"
  onClick={() => downloadInboxPDF(filteredItems)}
  disabled={!filteredItems.length}
>
  Download PDF
</button>

          </div>

          {/* LIST */}
          <div className="inbox-list">
            {loading ? (
              <div className="round-loader" />
            ) : filteredItems.length === 0 ? (
              <div className="no-data">No records found</div>
            ) : (
              filteredItems.map((item) => (
                <motion.div
                  key={item._id}
                  className="inbox-item clickable"
                  whileHover={{ scale: 1.02 }}
                  onClick={() =>
                    navigate(`/admin/inbox/${item.__type}/${item._id}`)
                  }
                >
                  <div className="inbox-text">
  <h4>
    {item.__type.toUpperCase()} •{" "}

    {item.__type === "report" && (
      <>
        {item.sender_id?.first_name} {item.sender_id?.last_name}
        {" "}({item.sender_role})
      </>
    )}

    {item.__type === "inquiry" && (
      <>
        {item.name || item.email || "User"}
      </>
    )}

    {item.__type === "forgot" && (
      <>
        {item.user_id?.first_name
          ? `${item.user_id.first_name} ${item.user_id.last_name}`
          : item.identifier || item.email || item.username || "User"}
        {" "} (Forgot Password)
      </>
    )}
  </h4>

                    <p>
                      {item.title ||
                        item.message ||
                        item.reason ||
                        "-"}
                    </p>
                  </div>

                  <span className={`status ${item.status}`}>
                    {item.status}
                  </span>
                </motion.div>
              ))
            )}
          </div>
        </div>
      );
    };

    export default Inbox;