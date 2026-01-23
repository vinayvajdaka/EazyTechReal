import { useEffect, useState, useContext, useMemo } from "react";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/AdminNotes.css";

const AdminNotes = () => {

    const BACKEND_URL="http://localhost:2000"
  const { getAllNotesAdmin, deleteNoteAdmin } =
    useContext(AppContext);

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  /* FILTER STATES */
  const [standardFilter, setStandardFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [search, setSearch] = useState("");

  /* DROPDOWNS */
  const [standards, setStandards] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    setLoading(true);

    const res = await getAllNotesAdmin();

    if (res?.success) {
      setNotes(res.notes);

      /* BUILD STANDARD LIST */
      const stdMap = new Map();
      res.notes.forEach((n) => {
        if (n.standard_id?._id) {
          stdMap.set(n.standard_id._id, n.standard_id);
        }
      });

      setStandards([...stdMap.values()]);
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  /* 🔁 UPDATE SUBJECTS WHEN STANDARD CHANGES */
  useEffect(() => {
    if (standardFilter === "all") {
      setSubjects([]);
      setSubjectFilter("all");
      return;
    }

    const subMap = new Map();

    notes.forEach((n) => {
      if (
        n.standard_id?._id === standardFilter &&
        n.subject_id?._id
      ) {
        subMap.set(n.subject_id._id, n.subject_id);
      }
    });

    setSubjects([...subMap.values()]);
    setSubjectFilter("all");
  }, [standardFilter, notes]);

  /* FILTERED NOTES */
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (
        standardFilter !== "all" &&
        n.standard_id?._id !== standardFilter
      )
        return false;

      if (
        subjectFilter !== "all" &&
        n.subject_id?._id !== subjectFilter
      )
        return false;

      if (
        search &&
        !n.title.toLowerCase().includes(search.toLowerCase())
      )
        return false;

      return true;
    });
  }, [notes, standardFilter, subjectFilter, search]);

  /* DELETE */
  const handleDelete = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;

    const res = await deleteNoteAdmin(noteId);

    if (res?.success) {
      toast.success(res.message);
      loadNotes();
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="admin-notes-page">
      {/* HEADER */}
      <div className="notes-header">
        <div>
          <h1>Notes</h1>
          <p>Manage all uploaded notes</p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="notes-filters">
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

        <div className="filter-group">
          <label>Subject</label>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            disabled={standardFilter === "all"}
          >
            <option value="all">All</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Search</label>
          <input
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <p className="loading-text">Loading notes...</p>
      ) : filteredNotes.length === 0 ? (
        <p className="no-data">No notes found</p>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((n) => (
            <div key={n._id} className="note-card">
              <h3>{n.title}</h3>

              <p className="meta">
                {n.standard_id?.name} • {n.subject_id?.name}
              </p>

              <p className="teacher">
                {n.teacher_id?.first_name}{" "}
                {n.teacher_id?.last_name}
              </p>

              {/* FILES */}
              <div className="files">
                {n.files.map((f, i) => (
                  <a
                    key={i}
                    href={`${BACKEND_URL}${f.file_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="file-link"
                  >
                    {f.file_type === "pdf"
                      ? "📄 PDF"
                      : "🖼 Image"}
                  </a>
                ))}
              </div>

              <button
                className="danger-btn"
                onClick={() => handleDelete(n._id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminNotes;