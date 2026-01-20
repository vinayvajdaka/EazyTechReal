import { useState, useEffect, useContext, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Inbox.css";

const Inbox = () => {
  const navigate = useNavigate();

  const {
    getAllInquiries,
    getAllForgotRequests,
    getAllReports,
  } = useContext(AppContext);

  const [type, setType] = useState("all");
  const [status, setStatus] = useState("pending");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    fetchData();
  }, [type]);

  const fetchData = async () => {
    setLoading(true);
    let data = [];

    try {
      if (type === "all" || type === "inquiry") {
        const res = await getAllInquiries();
        if (res?.success && res.inquiries?.length) {
          data.push(
            ...res.inquiries.map((i) => ({
              ...i,
              __type: "inquiry",
            }))
          );
        }
      }

      // keep these commented until backend ready
      // if (type === "all" || type === "forgot") {}
      // if (type === "all" || type === "report") {}

      setItems(data);
    } catch (err) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= STATUS FILTER ================= */
  const filteredItems = useMemo(() => {
    if (!items.length) return [];
    if (status === "all") return items;
    return items.filter((item) => item.status === status);
  }, [items, status]);

  /* ================= UI ================= */
  return (
    <div className="inbox-page">
      <div className="inbox-header">
        <h1>Inbox</h1>
        <p>All inquiries, password requests & reports</p>
      </div>

      {/* FILTERS */}
      <div className="inbox-filters">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="inquiry">Inquiry</option>
          <option value="forgot">Forgot Password</option>
          <option value="report">Report</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="all">All Status</option>
        </select>
      </div>

      {/* LIST */}
      <div className="inbox-list">
        {loading ? (
          <div className="round-loader" />
        ) : filteredItems.length === 0 ? (
          <div className="no-data">No records found</div>
        ) : (
          filteredItems.map((item) => (
            <motion.div
              key={item._id}
              className="inbox-item clickable"
              whileHover={{ scale: 1.02 }}
              onClick={() =>
                navigate(`/admin/inbox/${item._id}`)
              }
            >
              <div className="inbox-text">
                <h4>
                  {item.__type.toUpperCase()} •{" "}
                  {item.email || item.username || "User"}
                </h4>
                <p>{item.message || item.reason || "-"}</p>
              </div>

              <span className={`status ${item.status}`}>
                {item.status}
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Inbox;
