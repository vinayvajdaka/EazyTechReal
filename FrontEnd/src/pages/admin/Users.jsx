// src/pages/admin/Users.jsx

import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Users.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Users = () => {
  const navigate = useNavigate();

  const {
    getAllUsers,
    toggleUserStatus,
    getStandards,
  } = useContext(AppContext);

  const [users, setUsers] = useState([]);
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);

  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [standardFilter, setStandardFilter] = useState("all");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const userRes = await getAllUsers();
    const stdRes = await getStandards();

    if (userRes?.success) {
      setUsers(userRes.users);
    } else {
      toast.error("Failed to load users");
    }

    if (stdRes?.success) {
      setStandards(stdRes.standards);
    }

    setLoading(false);
  };

  const standardMap = useMemo(() => {
    const map = {};
    standards.forEach((s) => (map[s._id] = s.name));
    return map;
  }, [standards]);

  const userMap = useMemo(() => {
    const map = {};
    users.forEach((u) => (map[u._id] = u));
    return map;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;

      if (
        roleFilter === "student" &&
        standardFilter !== "all" &&
        String(u.standard_id) !== String(standardFilter)
      )
        return false;

      if (
        roleFilter === "teacher" &&
        standardFilter !== "all" &&
        !u.assigned_standards?.some(
          (sid) => String(sid) === String(standardFilter)
        )
      )
        return false;

      return true;
    });
  }, [users, roleFilter, statusFilter, standardFilter]);

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === "active" ? "inactive" : "active";

    if (!window.confirm(`${nextStatus === "active" ? "Activate" : "Deactivate"} this user?`))
      return;

    const res = await toggleUserStatus(user._id, nextStatus);

    if (res?.success) {
      toast.success(res.message);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  /* ================= PDF DOWNLOAD ================= */
  const handleDownloadPDF = () => {
    if (!filteredUsers.length) return;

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
    doc.text("Users Report", pageWidth - 14, 18, { align: "right" });

    /* META */
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.text(`Date: ${today}`, 14, 38);
    const roleLabel =
  roleFilter === "all"
    ? "All Roles"
    : roleFilter.charAt(0).toUpperCase() + roleFilter.slice(1);

const statusLabel =
  statusFilter === "all"
    ? "All Statuses"
    : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);

let standardLabel = null;

if (roleFilter === "student" || roleFilter === "teacher") {
  standardLabel =
    standardFilter === "all"
      ? "All Standards"
      : standardMap[standardFilter] || "Unknown Standard";
}

const filterText = standardLabel
  ? `Filters: ${roleLabel} · ${statusLabel} · ${standardLabel}`
  : `Filters: ${roleLabel} · ${statusLabel}`;

doc.text(filterText, 14, 44);

    const tableData = filteredUsers.map((u) => {
      let info = "-";

      if (u.role === "student") {
        info = standardMap[u.standard_id] || "-";
      }

      if (u.role === "teacher") {
        info = u.assigned_standards?.length
          ? u.assigned_standards
              .map((sid) => standardMap[sid])
              .filter(Boolean)
              .join(", ")
          : "-";
      }

      if (u.role === "parent") {
        info = u.children?.length
          ? u.children
              .map((cid) => {
                const c = userMap[cid];
                return c
                  ? `${c.first_name} (${standardMap[c.standard_id] || "-"})`
                  : null;
              })
              .filter(Boolean)
              .join(", ")
          : "-";
      }

      return [
        `${u.first_name} ${u.last_name}`,
        u.username,
        u.role,
        u.status,
        info,
      ];
    });

    autoTable(doc, {
      startY: 54,
      head: [["Name", "Username", "Role", "Status", "Info"]],
      body: tableData,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: [31, 41, 55],
      },
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        4: { cellWidth: 50 },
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

    doc.save(`Users_Report_${today}.pdf`);
  };

  return (
    <div className="users-page">
      {/* HEADER */}
      <div className="users-header">
        <div>
          <h1>Users</h1>
          <p>Manage all system users</p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="primary-btn" onClick={handleDownloadPDF}>
            Download PDF
          </button>

          <button
            className="primary-btn"
            onClick={() => navigate("/admin/users/create")}
          >
            + Create User
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="users-filters">
        <div className="filter-group">
          <label>Role</label>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setStandardFilter("all");
            }}
          >
            <option value="all">All</option>
            <option value="admin">Admin</option>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="parent">Parent</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {(roleFilter === "student" || roleFilter === "teacher") && (
          <div className="filter-group">
            <label>Standard</label>
            <select
              value={standardFilter}
              onChange={(e) => setStandardFilter(e.target.value)}
            >
              <option value="all">All</option>
              {standards.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="users-table">
        {loading ? (
          <div className="table-loader"><div className="loader" /></div>
        ) : filteredUsers.length === 0 ? (
          <p className="no-data">No users found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Role</th>
                <th>Status</th>
                <th>Info</th>
                <th style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td
                    className="clickable"
                    onClick={() => navigate(`/admin/users/${u._id}`)}
                  >
                    {u.first_name} {u.last_name}
                  </td>
                  <td>{u.username}</td>
                  <td className="capitalize">{u.role}</td>
                  <td>
                    <span className={`status ${u.status}`}>
                      {u.status}
                    </span>
                  </td>
                  <td>
                    {u.role === "student" && (standardMap[u.standard_id] || "-")}
                    {u.role === "teacher" &&
                      (u.assigned_standards?.length
                        ? u.assigned_standards
                            .map((sid) => standardMap[sid])
                            .filter(Boolean)
                            .join(", ")
                        : "-")}
                    {u.role === "parent" &&
                      (u.children?.length
                        ? u.children
                            .map((cid) => {
                              const c = userMap[cid];
                              return c
                                ? `${c.first_name} (${standardMap[c.standard_id] || "-"})`
                                : null;
                            })
                            .filter(Boolean)
                            .join(", ")
                        : "-")}
                    {u.role === "admin" && "-"}
                  </td>

                  <td className="actions">
                    {u.status === "active" && (
                      <button
                        className="action-link edit"
                        onClick={() => navigate(`/admin/users/update/${u._id}`)}
                      >
                        Edit
                      </button>
                    )}

                    {u.status === "active" ? (
                      <button
                        className="action-link danger"
                        onClick={() => handleToggleStatus(u)}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        className="action-link success"
                        onClick={() => handleToggleStatus(u)}
                      >
                        Activate
                      </button>
                    )}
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

export default Users;