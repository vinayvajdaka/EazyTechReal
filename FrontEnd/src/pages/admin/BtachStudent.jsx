import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/BatchStudents.css";

const BatchStudents = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getBatchById,
    getStudentsOfBatch,
    removeStudentFromBatch,
  } = useContext(AppContext);

  const [batch, setBatch] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);

    const b = await getBatchById(id);
    if (!b.success) {
      toast.error(b.message);
      return navigate("/admin/academics/batches");
    }

    const s = await getStudentsOfBatch(id);

    setBatch(b.batch);
    setStudents(s.success ? s.students : []);
    setLoading(false);
  };

  const removeStudent = async (studentId) => {
    if (!window.confirm("Remove student from this batch?")) return;

    const res = await removeStudentFromBatch(studentId);
    if (res.success) {
      toast.success("Student removed");
      load();
    } else toast.error(res.message);
  };

  if (loading) return <div className="round-loader" />;

  return (
    <div className="batch-students-page">
      <div className="batch-header">
         <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>
        <h1>{batch.name}</h1>
        <p>{batch.standard_id?.name}</p>

        <button
          className="primary-btn"
          onClick={() =>
            navigate(`/admin/academics/batches/${id}/assign`)
          }
        >
          Assign Students
        </button>
      </div>

      {students.length === 0 ? (
        <p className="no-data">No students assigned</p>
      ) : (
        <table className="students-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Standard</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td>{s.first_name} {s.last_name}</td>
                <td>{s.username}</td>
                <td>{s.standard_id?.name}</td>
                <td>
                  <button
                    className="danger-btn"
                    onClick={() => removeStudent(s._id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BatchStudents;
