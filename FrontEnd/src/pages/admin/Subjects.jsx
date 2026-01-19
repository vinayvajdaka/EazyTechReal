import { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Streams.css";

const Subjects = () => {
  const navigate = useNavigate();

  const {
    getSubjects,
    updateSubject,
    deleteSubject,
    getStandards,
    getAllUsers,
  } = useContext(AppContext);

  const [subjects, setSubjects] = useState([]);
  const [standards, setStandards] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editStandard, setEditStandard] = useState("");

  /* FILTER */
  const [standardFilter, setStandardFilter] = useState("all");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);

    const subRes = await getSubjects();
    const stdRes = await getStandards();
    const userRes = await getAllUsers();

    if (subRes.success) setSubjects(subRes.subjects);
    else toast.error(subRes.message);

    if (stdRes.success) setStandards(stdRes.standards);

    if (userRes.success) {
      setTeachers(userRes.users.filter((u) => u.role === "teacher"));
    }

    setLoading(false);
  };

  /* STANDARD → STREAM MAP */
  const standardStreamMap = useMemo(() => {
    const map = {};
    standards.forEach((std) => {
      map[std._id] = std.stream_id?.name || "-";
    });
    return map;
  }, [standards]);

  /* SUBJECT → TEACHERS MAP */
  const subjectTeacherMap = useMemo(() => {
    const map = {};

    teachers.forEach((t) => {
      t.assigned_subjects?.forEach((subId) => {
        if (!map[subId]) map[subId] = [];
        map[subId].push(`${t.first_name} ${t.last_name}`);
      });
    });

    return map;
  }, [teachers]);

  /* FILTERED SUBJECTS */
  const filteredSubjects = useMemo(() => {
    if (standardFilter === "all") return subjects;

    return subjects.filter((sub) => {
      const stdId =
        typeof sub.standard_id === "object"
          ? sub.standard_id._id
          : sub.standard_id;

      return stdId === standardFilter;
    });
  }, [subjects, standardFilter]);

  /* START EDIT */
  const startEdit = (sub) => {
    const standardId =
      typeof sub.standard_id === "object"
        ? sub.standard_id._id
        : sub.standard_id;

    setEditingId(sub._id);
    setEditName(sub.name);
    setEditStandard(standardId);
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) {
      toast.error("Subject name is required");
      return;
    }

    if (!editStandard) {
      toast.error("Standard is required");
      return;
    }

    if (!window.confirm("Update this subject?")) return;

    const res = await updateSubject(id, {
      name: editName.trim(),
      standard_id: editStandard,
    });

    if (res.success) {
      toast.success(res.message);
      setEditingId(null);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this subject?")) return;

    const res = await deleteSubject(id);

    if (res.success) {
      toast.success(res.message);
      fetchAll();
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="streams-page">
      {/* HEADER */}
      <div className="streams-header">
        <div>
          <h1>Subjects</h1>
          <p>Manage subjects under standards</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/admin/academics/subjects/create")}
        >
          + Create Subject
        </button>
      </div>

      {/* FILTER */}
      <div className="streams-filters">
        <div className="filter-group">
          <label>Standard</label>
          <select
            value={standardFilter}
            onChange={(e) => setStandardFilter(e.target.value)}
          >
            <option value="all">All Standards</option>
            {standards.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TABLE */}
      <div className="streams-table">
        {loading ? (
          <p className="loading-text">Loading subjects...</p>
        ) : filteredSubjects.length === 0 ? (
          <p className="no-data">No subjects found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Standard</th>
                <th>Stream</th>
                <th>Assigned To</th>
                <th style={{ width: 240 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSubjects.map((sub) => {
                const standardId =
                  typeof sub.standard_id === "object"
                    ? sub.standard_id._id
                    : sub.standard_id;

                const currentStandardId =
                  editingId === sub._id ? editStandard : standardId;

                return (
                  <tr key={sub._id}>
                    {/* SUBJECT */}
                    <td>
                      {editingId === sub._id ? (
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      ) : (
                        sub.name
                      )}
                    </td>

                    {/* STANDARD */}
                    <td>
                      {editingId === sub._id ? (
                        <select
                          value={editStandard}
                          onChange={(e) =>
                            setEditStandard(e.target.value)
                          }
                        >
                          <option value="">Select Standard</option>
                          {standards.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        standards.find((s) => s._id === standardId)?.name ||
                        "-"
                      )}
                    </td>

                    {/* STREAM */}
                    <td>
                      {standardStreamMap[currentStandardId] || "-"}
                    </td>

                    {/* ASSIGNED TO */}
                    <td>
                      {subjectTeacherMap[sub._id]?.length
                        ? subjectTeacherMap[sub._id].join(", ")
                        : "-"}
                    </td>

                    {/* ACTIONS */}
                    <td className="actions">
                      {editingId === sub._id ? (
                        <>
                          <button
                            className="link-btn"
                            onClick={() => handleUpdate(sub._id)}
                          >
                            Save
                          </button>
                          <button
                            className="danger-btn"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="link-btn"
                            onClick={() => startEdit(sub)}
                          >
                            Edit
                          </button>
                          <button
                            className="danger-btn"
                            onClick={() => handleDelete(sub._id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Subjects;
