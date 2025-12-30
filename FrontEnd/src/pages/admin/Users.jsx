import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../Styles/admin/Users.css";

const demoUsers = [
  {
    id: 1,
    first_name: "Rahul",
    last_name: "Shah",
    role: "student",
    status: "active",
  },
  {
    id: 2,
    first_name: "Anita",
    last_name: "Patel",
    role: "teacher",
    status: "active",
  },
  {
    id: 3,
    first_name: "Admin",
    last_name: "One",
    role: "admin",
    status: "inactive",
  },
  {
    id: 4,
    first_name: "Suresh",
    last_name: "Mehta",
    role: "parent",
    status: "active",
  },
];

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState(demoUsers);

  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "inactive" : "active" }
          : u
      )
    );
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

      {/* TABLE */}
      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.first_name} {u.last_name}
                </td>
                <td className="capitalize">{u.role}</td>
                <td>
                  <span className={`status ${u.status}`}>
                    {u.status}
                  </span>
                </td>
                <td className="actions">
                  {u.status === "active" ? (
                    <>
                      <button
                        className="link-btn"
                        onClick={() =>
                          navigate(`/admin/users/update/${u.id}`)
                        }
                      >
                        Update
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => toggleStatus(u.id)}
                      >
                        Deactivate
                      </button>
                    </>
                  ) : (
                    <button
                      className="success-btn"
                      onClick={() => toggleStatus(u.id)}
                    >
                      Activate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
