import { useEffect, useState, useContext } from "react";
import AppContext from "../../../context/Appcontext";
import "../../../Styles/admin/AdminLeaderboard.css";
import { useNavigate } from "react-router-dom";


const AdminLeaderboard = () => {

  const navigate=useNavigate()
  const { getStandards, getLeaderboard } = useContext(AppContext);

  const [standards, setStandards] = useState([]);
  const [standardId, setStandardId] = useState("");

  const [top3, setTop3] = useState([]);
  const [rest, setRest] = useState([]);
  const [loading, setLoading] = useState(true);

  /* LOAD STANDARDS */
  useEffect(() => {
    loadStandards();
  }, []);

  /* LOAD LEADERBOARD ON STANDARD CHANGE */
  useEffect(() => {
    if (standardId) loadLeaderboard();
  }, [standardId]);

  const loadStandards = async () => {
    const res = await getStandards();

    if (res?.success && res.standards.length > 0) {
      setStandards(res.standards);
      setStandardId(res.standards[0]._id); // default
    }
  };

  const loadLeaderboard = async () => {
    setLoading(true);

    const res = await getLeaderboard({ standardId });

    if (res?.success) {
      setTop3(res.top3 || []);
      setRest(res.rest || []);
    } else {
      setTop3([]);
      setRest([]);
    }

    setLoading(false);
  };

  return (
    <div className="leaderboard-page">
      {/* HEADER */}
      <div className="leaderboard-header">
        <div>
          <h1>Leaderboard</h1>
          <p>Top performing students by standard</p>
        </div>

        <select
          value={standardId}
          onChange={(e) => setStandardId(e.target.value)}
        >
          {standards.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="loading-text">Loading leaderboard...</p>
      ) : top3.length === 0 ? (
        <p className="no-data">No leaderboard data</p>
      ) : (
        <>
          {/* 🏆 TOP 3 */}
          <div className="podium">
            {top3.map((u, i) => (
             <div
  key={u._id}
  className={`podium-card ${i === 0 ? "first" : ""}`}
  onClick={() => navigate(`/admin/users/${u._id}`)}
  style={{ cursor: "pointer" }}
>
                <div className="avatar">{u.name[0]}</div>
                <span className="rank">#{u.rank}</span>
                <h4>{u.name}</h4>
                <p>{u.points} pts</p>
              </div>
            ))}
          </div>

          {/* LIST */}
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Points</th>
              </tr>
            </thead>
            <tbody>
              {rest.map((u) => (
               <tr
  key={u._id}
  onClick={() => navigate(`/admin/users/${u._id}`)}
  style={{ cursor: "pointer" }}
>
                  <td>#{u.rank}</td>
                  <td>{u.name}</td>
                  <td>{u.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default AdminLeaderboard;