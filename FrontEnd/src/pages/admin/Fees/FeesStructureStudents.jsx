import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/Fees.css";

const FeesStructureStudents = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getFeesStructureStudents,
    updateFeeStatusManually,
  } = useContext(AppContext);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    const res = await getFeesStructureStudents(id);
    if (res?.success) {
      setStudents(res.students || []);
    } else {
      toast.error("Failed to load students");
    }
    setLoading(false);
  };

  /* ================= TOGGLE PAID / UNPAID ================= */
  const handleToggleStatus = async (e, student) => {
    e.stopPropagation();

    const newStatus =
      student.status === "paid" ? "unpaid" : "paid";

    if (
      !window.confirm(
        `Mark this fee as ${newStatus.toUpperCase()}?`
      )
    )
      return;

    setUpdatingId(student._id);

    const res = await updateFeeStatusManually({
      studentFeeId: student._id,
      status: newStatus,
    });

    setUpdatingId(null);

    if (res?.success) {
      toast.success(
        `Fee marked as ${newStatus}`
      );
      loadStudents();
    } else {
      toast.error("Failed to update fee status");
    }
  };

  return (
    <div className="fees-page">
      <div className="fees-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>
        <div>
          <h1>Students Fees</h1>
          <p>Paid / Unpaid / Partial status</p>
        </div>
      </div>

      <div className="fees-table">
        {loading ? (
          <div className="loader-wrap">
            <div className="loader" />
          </div>
        ) : students.length === 0 ? (
          <p className="no-data">No students found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Paid Amount</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {students.map((s) => (
                <tr
                  key={s._id}
                  className="click"
                  onClick={() =>
                    navigate(`/admin/fees/student/${s._id}`)
                  }
                >
                  <td>
                    {s.student_id.first_name}{" "}
                    {s.student_id.last_name}
                  </td>

                  <td>₹ {s.paid_amount || 0}</td>

                  <td>
                    <span className={`status ${s.status}`}>
                      {s.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className={`${
                        s.status === "paid"
                          ? "action-link danger"
                          : "action-link success"
                      }`}
                      disabled={updatingId === s._id}
                      onClick={(e) =>
                        handleToggleStatus(e, s)
                      }
                    >
                      {updatingId === s._id
                        ? "Updating..."
                        : s.status === "paid"
                        ? "Mark Unpaid"
                        : "Mark Paid"}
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

export default FeesStructureStudents;