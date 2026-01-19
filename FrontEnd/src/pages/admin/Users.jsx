import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Users.css";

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

  /* FILTER STATES */
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [standardFilter, setStandardFilter] = useState("all");

  /* FETCH DATA */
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

  /* STANDARD MAP */
  const standardMap = useMemo(() => {
    const map = {};
    standards.forEach((s) => {
      map[s._id] = s.name;
    });
    return map;
  }, [standards]);

  /* USER MAP (FOR QUICK CHILD LOOKUP) */
  const userMap = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[u._id] = u;
    });
    return map;
  }, [users]);

  /* FILTERED USERS */
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;

      /* STUDENT FILTER */
      if (
        roleFilter === "student" &&
        standardFilter !== "all" &&
        String(u.standard_id) !== String(standardFilter)
      ) {
        return false;
      }

      /* TEACHER FILTER */
      if (
        roleFilter === "teacher" &&
        standardFilter !== "all" &&
        !u.assigned_standards?.some(
          (sid) => String(sid) === String(standardFilter)
        )
      ) {
        return false;
      }

      return true;
    });
  }, [users, roleFilter, statusFilter, standardFilter]);

  /* TOGGLE STATUS */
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

  return (
    <div className="users-page">
      {/* HEADER */}
      <div className="users-header">
        <div>
          <h1>Users</h1>
          <p>Manage all system users</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/admin/users/create")}
        >
          + Create User
        </button>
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
          <p className="loading-text">Loading users...</p>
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

                  {/* INFO */}
                  <td>
                    {/* STUDENT */}
                    {u.role === "student" &&
                      (standardMap[u.standard_id] || "-")}

                    {/* TEACHER */}
                    {u.role === "teacher" &&
                      (u.assigned_standards?.length
                        ? u.assigned_standards
                            .map((sid) => standardMap[sid])
                            .filter(Boolean)
                            .join(", ")
                        : "-")}

                    {/* PARENT */}
                    {u.role === "parent" &&
                      (u.children?.length
                        ? u.children
                            .map((cid) => {
                              const child = userMap[cid];
                              if (!child) return null;

                              return `${child.first_name} (${standardMap[child.standard_id] || "-"})`;
                            })
                            .filter(Boolean)
                            .join(", ")
                        : "-")}

                    {/* ADMIN */}
                    {u.role === "admin" && "-"}
                  </td>

                  {/* ACTIONS */}
                  <td className="actions">
                    {u.status === "active" && (
                      <button
                        className="link-btn"
                        onClick={() =>
                          navigate(`/admin/users/update/${u._id}`)
                        }
                      >
                        Edit
                      </button>
                    )}

                    {u.status === "active" ? (
                      <button
                        className="danger-btn"
                        onClick={() => handleToggleStatus(u)}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        className="success-btn"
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
