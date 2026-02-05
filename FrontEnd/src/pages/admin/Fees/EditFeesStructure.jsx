import { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/FeesCreate.css";

const EditFeesStructure = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    getAdminFeesStructureById,
    updateFeesStructure,
  } = useContext(AppContext);

  const [standardName, setStandardName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);

  /* ================= LOAD FEES STRUCTURE ================= */
  useEffect(() => {
    loadFeesStructure();
  }, []);

  const loadFeesStructure = async () => {
    const res = await getAdminFeesStructureById(id);

    if (res?.success) {
      const fee = res.data;
      setStandardName(fee.standard_id?.name || "Not Assigned");
      setAmount(fee.total_amount || "");
    } else {
      toast.error("Failed to load fees structure");
      navigate(-1);
    }

    setLoading(false);
  };

  /* ================= UPDATE ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!amount) {
      toast.error("Amount is required");
      return;
    }

    if (Number(amount) <= 0) {
      toast.error("Invalid amount");
      return;
    }

    if (!window.confirm("Update fees amount?")) return;

    const res = await updateFeesStructure(id, {
      total_amount: Number(amount),
    });

    if (res?.success) {
      toast.success("Fees structure updated");
      navigate("/admin/fees");
    } else {
      toast.error(res?.message || "Update failed");
    }
  };

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="fees-create-page">
      <form className="fees-create-card" onSubmit={handleSubmit}>
        <h2>Edit Fees Structure</h2>
        <p className="muted">Update fee amount (standard cannot be changed)</p>

        {/* STANDARD (READ ONLY) */}
        <input
          type="text"
          value={standardName}
          disabled
          className="read-only-input"
        />

        {/* AMOUNT */}
        <input
          type="number"
          placeholder="Total Fees Amount (₹)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* ACTIONS */}
        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            Update Fees
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditFeesStructure;