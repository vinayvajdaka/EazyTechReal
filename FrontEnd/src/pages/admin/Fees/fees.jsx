import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../../Styles/admin/Fees.css";

const Fees = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  /* 🔹 DUMMY DATA (for now) */
  const [fees, setFees] = useState([]);

  useEffect(() => {
    // simulate api
    setTimeout(() => {
      setFees([
        {
          _id: "1",
          standard: "10th",
          stream: "-",
          amount: 8000,
          status: "active",
        },
        {
          _id: "2",
          standard: "11th",
          stream: "Science",
          amount: 12000,
          status: "active",
        },
        {
          _id: "3",
          standard: "12th",
          stream: "Commerce",
          amount: 10000,
          status: "inactive",
        },
      ]);
      setLoading(false);
    }, 700);
  }, []);

  return (
    <div className="fees-page">
      {/* HEADER */}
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

      {/* TABLE */}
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
                <th>Stream</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id}>
                  <td>{f.standard}</td>
                  <td>{f.stream}</td>
                  <td>₹ {f.amount}</td>

                  <td>
                    <span className={`status ${f.status}`}>
                      {f.status}
                    </span>
                  </td>

                  <td className="actions">
                    <button
                      className="link-btn"
                      onClick={() =>
                        navigate(`/admin/fees/edit/${f._id}`)
                      }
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