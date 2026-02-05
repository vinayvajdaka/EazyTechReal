import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/Fees.css";

const Fees = () => {
  const navigate = useNavigate();

  const {
    getAdminFeesStructure, // ✅ CORRECT API
  } = useContext(AppContext);

  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD FEES STRUCTURE ================= */
  useEffect(() => {
    loadFeesStructure();
  }, []);

  const loadFeesStructure = async () => {
    setLoading(true);

    const res = await getAdminFeesStructure();

    if (res?.success) {
      setFees(res.data || []);
    } else {
      toast.error("Failed to load fees structure");
    }

    setLoading(false);
  };

  return (
    <div className="fees-page">
      {/* ================= HEADER ================= */}
      <div className="fees-header">
        <div>
          <h1>Fees Structure</h1>
          <p>Standard wise fees management</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/admin/fees/create")}
        >
          + Create Fees Structure
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="fees-table">
        {loading ? (
          <div className="loader-wrap">
            <div className="loader" />
          </div>
        ) : fees.length === 0 ? (
          <p className="no-data">No fees structure found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Standard</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
  {fees.map((f) => (
    <tr
      key={f._id}
      className="clickable-row"
      onClick={() =>
        navigate(`/admin/fees/${f._id}/students`)
      }
    >
      <td>
        {f.standard_id?.name || (
          <span className="muted">Not Assigned</span>
        )}
      </td>

      <td>₹ {f.total_amount}</td>

      <td>
        <span className={`status ${f.status || "active"}`}>
          {f.status || "active"}
        </span>
      </td>

      <td className="actions">
        <button
          className="link-btn"
          onClick={(e) => {
            e.stopPropagation(); // ⛔ prevent row click
            navigate(`/admin/fees/edit/${f._id}`);
          }}
        >
          Edit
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

export default Fees;