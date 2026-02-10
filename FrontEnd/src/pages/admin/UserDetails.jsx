import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/UserDetails.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ✅ SAFE ID HELPER */
const getId = (v) => (typeof v === "object" ? v?._id : v);

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getUserById,
    getStandards,
    getSubjects,
    toggleUserStatus,
  } = useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [standards, setStandards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [childrenDetails, setChildrenDetails] = useState([]);

  /* ================= TOGGLE STATUS ================= */
  const handleToggleStatus = async () => {
    const nextStatus = user.status === "active" ? "inactive" : "active";

    if (
      !window.confirm(
        `${nextStatus === "active" ? "Activate" : "Deactivate"} this user?`
      )
    )
      return;

    const res = await toggleUserStatus(user._id, nextStatus);

    if (res?.success) {
      toast.success(res.message);

      const updatedUserRes = await getUserById(user._id);
      if (updatedUserRes.success) {
        setUser(updatedUserRes.user);
      }
    } else {
      toast.error(res.message || "Failed to update status");
    }
  };

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);

    const userRes = await getUserById(id);
    if (!userRes.success) {
      toast.error("Failed to load user");
      navigate("/admin/users");
      return;
    }

    const u = userRes.user;
    setUser(u);

    const stdRes = await getStandards();
    if (stdRes.success) setStandards(stdRes.standards);

    const subRes = await getSubjects();
    if (subRes.success) setSubjects(subRes.subjects);

    if (u.role === "parent" && u.children?.length) {
      const childResults = await Promise.all(
        u.children.map((cid) => getUserById(getId(cid)))
      );

      setChildrenDetails(
        childResults.filter((r) => r.success).map((r) => r.user)
      );
    }

    setLoading(false);
  };

  /* ================= MAPS ================= */
  const standardMap = {};
  standards.forEach((s) => (standardMap[s._id] = s.name));

  const subjectMap = {};
  subjects.forEach((s) => (subjectMap[s._id] = s.name));

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = () => {
    if (!user) return;

    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const today = new Date().toLocaleDateString();

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 28, "F");

    doc.setTextColor(255);
    doc.setFontSize(16);
    doc.text("Jacky Group Tuition Classes", 14, 18);

    doc.setFontSize(10);
    doc.text("User Details Report", pageWidth - 14, 18, { align: "right" });

    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    doc.text(`Role: ${user.role}`, 14, 44);

    autoTable(doc, {
      startY: 54,
      head: [["Field", "Value"]],
      body: [
        ["Name", `${user.first_name} ${user.last_name}`],
        ["Username", user.username],
        ["Email", user.email || "-"],
        ["Phone", user.phone || "-"],
        ["Status", user.status],
      ],
      theme: "grid",
      headStyles: { fillColor: [99, 102, 241], textColor: 255 },
      styles: { fontSize: 10 },
      columnStyles: { 0: { cellWidth: 45 } },
    });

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

    doc.save(`User_${user.username}_${today}.pdf`);
  };

  if (loading) {
    return <p className="loading-text">Loading user details...</p>;
  }

  if (!user) return null;

  return (
    <div className="user-details-page">
      <div className="user-details-card">
        {/* ================= HEADER ================= */}
        <div className="details-header">
          <div>
            <h1>
              {user.first_name} {user.last_name}
            </h1>
            <p className="capitalize">{user.role}</p>
          </div>

          <div className="header-actions">
           

            {user.status === "active" ? (
              <button className="danger-btn" onClick={handleToggleStatus}>
                Deactivate
              </button>
            ) : (
              <button className="success-btn" onClick={handleToggleStatus}>
                Activate
              </button>
            )}
          </div>
           <button className="primary-btn" onClick={handleDownloadPDF}>
              Download PDF
            </button>
        </div>

        {/* ================= BASIC INFO ================= */}
        <div className="details-section">
          <h3>Basic Information</h3>
          <div className="details-grid">
            <div>
              <span>Username</span>
              <p>{user.username}</p>
            </div>
            <div>
              <span>Status</span>
              <p className={user.status}>{user.status}</p>
            </div>
            <div>
              <span>Email</span>
              <p>{user.email || "-"}</p>
            </div>
            <div>
              <span>Phone</span>
              <p>{user.phone || "-"}</p>
            </div>
          </div>
        </div>

        {/* ================= STUDENT ================= */}
        {user.role === "student" && (
          <div className="details-section">
            <h3>Academic Info</h3>
            <div className="details-grid">
              <div>
                <span>Standard</span>
                <p>{standardMap[getId(user.standard_id)] || "-"}</p>
              </div>
              <div>
                <span>Batch</span>
                <p>
                  {typeof user.batch_id === "object"
                    ? user.batch_id?.name
                    : "-"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TEACHER ================= */}
        {user.role === "teacher" && (
          <div className="details-section">
            <h3>Teaching Assignment</h3>
            <div className="details-grid">
              <div>
                <span>Standards</span>
                <p>
                  {user.assigned_standards?.length
                    ? user.assigned_standards
                        .map((sid) => standardMap[getId(sid)])
                        .filter(Boolean)
                        .join(", ")
                    : "-"}
                </p>
              </div>

              <div>
                <span>Subjects</span>
                <p>
                  {user.assigned_subjects?.length
                    ? user.assigned_subjects
                        .map((sid) => subjectMap[getId(sid)])
                        .filter(Boolean)
                        .join(", ")
                    : "-"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= PARENT ================= */}
        {user.role === "parent" && (
          <div className="details-section">
            <h3>Children</h3>
            <div className="details-grid">
              {childrenDetails.length ? (
                childrenDetails.map((c) => (
                  <div key={c._id}>
                    <span>Child</span>
                    <p>
                      {c.first_name} (
                      {standardMap[getId(c.standard_id)] || "-"})
                    </p>
                  </div>
                ))
              ) : (
                <p>-</p>
              )}
            </div>
          </div>
        )}

        {/* ================= FOOTER ACTIONS ================= */}
        <div className="details-actions">
          {user.status === "active" && (
            <button
              className="primary-btn"
              onClick={() => navigate(`/admin/users/update/${user._id}`)}
            >
              Edit User
            </button>
          )}

          <button
            className="primary-btn"
            onClick={() => navigate("/admin/users")}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;