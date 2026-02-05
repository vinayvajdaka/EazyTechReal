import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/StudentFeesDetails.css";

const StudentFeeDetails = () => {
  const { studentFeeId } = useParams();
  const navigate = useNavigate();

  const { getStudentFeeDetailsAdmin } = useContext(AppContext);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetails();
  }, []);

  const loadDetails = async () => {
    const res = await getStudentFeeDetailsAdmin(studentFeeId);

    if (res?.success) {
      setData(res.data);
    } else {
      toast.error("Failed to load student fee details");
      navigate(-1);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="loader" />
      </div>
    );
  }

  return (
  <div className="profile-page">
  <div className="profile-card">
    {/* HEADER */}
    <div className="profile-header">
      <h1>{data.student_name}</h1>
      <span className="role">{data.standard}</span>
    </div>

    {/* SECTION */}
    <h3 className="section-title">Fee Information</h3>

    {/* INFO GRID */}
  <div className="info-grid">
  <div className="info-box">
    <label>Total Fees</label>
    <p>₹ {data.total_amount}</p>
  </div>

  <div className="info-box success">
    <label>Paid</label>
    <p>₹ {data.paid_amount}</p>
  </div>

  <div className="info-box warning">
    <label>Pending</label>
    <p>₹ {data.pending_amount}</p>
  </div>

  <div className="info-box status-box">
    <label>Status</label>
    <span className={`status ${data.status}`}>
      {data.status}
    </span>
  </div>
</div>

    {/* ACTIONS */}
    <div className="profile-actions">
      <button
        className="secondary-btn"
        onClick={() => navigate(-1)}
      >
        Back
      </button>
    </div>
  </div>
</div>
  );
};

export default StudentFeeDetails;