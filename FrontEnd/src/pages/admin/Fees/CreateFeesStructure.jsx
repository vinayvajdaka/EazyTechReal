import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/FeesCreate.css";

const CreateFeesStructure = () => {
  const navigate = useNavigate();

  const {
    getStandards,
    createFeesStructure,
  } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [standardId, setStandardId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= LOAD STANDARDS ================= */
  useEffect(() => {
    loadStandards();
  }, []);

  const loadStandards = async () => {
    const res = await getStandards();
    if (res?.success) setStandards(res.standards);
    else toast.error("Failed to load standards");
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!standardId || !amount) {
      toast.error("All fields are required");
      return;
    }

    if (Number(amount) <= 0) {
      toast.error("Invalid fee amount");
      return;
    }

     console.log(standardId)
    if (!window.confirm("Create fee structure for this standard?")) return;

    setLoading(true);
   

    const res = await createFeesStructure({

      standardId: standardId,
      totalAmount: Number(amount),
    });

    setLoading(false);

    if (res?.success) {
      toast.success("Fees structure created");
      navigate("/admin/fees");
    } else {
      toast.error(res?.message || "Failed to create fees");
    }
  };

  return (
    <div className="fees-create-page">
      
      
      <form className="fees-create-card" onSubmit={handleSubmit}>
        
        <h2>Create Fees Structure</h2>
        <p className="muted">
          Set standard-wise fee amount
        </p>

        {/* STANDARD */}
        <select
          value={standardId}
          onChange={(e) => setStandardId(e.target.value) }
        >
          <option value="">Select Standard</option>
          {standards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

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
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Fees"}
          </button>
        </div>

        {/* LOADER */}
        {loading && <div className="loader" />}
      </form>
    </div>
  );
};

export default CreateFeesStructure;