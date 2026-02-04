import {
  FiUser,
  FiX,
  FiChevronDown,
  FiInbox,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import {
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useState, useContext, useEffect } from "react";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/Sidebar.css";

const Sidebar = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  /* 🔥 INBOX STATE */
  const {
    pendingInboxCount,
    getInboxPendingCount,
  } = useContext(AppContext);

  console.log(pendingInboxCount)

  const [academicsOpen, setAcademicsOpen] = useState(
    location.pathname.startsWith("/admin/academics")
  );

  console.log(pendingInboxCount)

  /* 🔄 LOAD PENDING COUNT */
  useEffect(() => {
    getInboxPendingCount();
  }, []);

  /* 📱 CLOSE ON MOBILE */
  const handleCloseOnMobile = () => {
    if (window.innerWidth < 768) setOpen(false);
  };

  return (
    <motion.aside
      className="sidebar"
      animate={{ x: open ? 0 : "-100%" }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* TOP */}
      <div className="sidebar-top">
        <div className="sidebar-logo">EazyTech</div>

        <div className="sidebar-icons">
          <FiUser
            className="sidebar-profile"
            onClick={() => {
              handleCloseOnMobile();
              navigate("/admin/profile");
            }}
          />
          <FiX
            className="close-btn"
            onClick={() => setOpen(false)}
          />
        </div>
      </div>

      {/* NAV */}
      <nav className="sidebar-nav">
        <NavLink
          to="/admin/dashboard"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Dashboard
        </NavLink>

        {/* 🔔 INBOX */}
        <NavLink
          to="/admin/inbox"
          className="sidebar-link inbox-link"
          onClick={handleCloseOnMobile}
        >
          <span className="inbox-left">
            <FiInbox className="inbox-icon" />
            Inbox
          </span>

          {pendingInboxCount > 0 && (
            <span className="inbox-badge">
              {pendingInboxCount}
            </span>
          )}
        </NavLink>

        <NavLink
          to="/admin/users"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Users
        </NavLink>

        {/* ACADEMICS */}
        <div
          className={`sidebar-link sidebar-dropdown ${
            academicsOpen ? "open" : ""
          }`}
          onClick={() => setAcademicsOpen((p) => !p)}
        >
          <span>Academics</span>
          <FiChevronDown
            className={`chevron ${
              academicsOpen ? "rotate" : ""
            }`}
          />
        </div>

        <AnimatePresence>
          {academicsOpen && (
            <motion.div
              className="sidebar-submenu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              {[
                ["Streams", "/admin/academics/streams"],
                ["Standards", "/admin/academics/standards"],
                ["Subjects", "/admin/academics/subjects"],
                ["Timetable", "/admin/academics/timetable"],
                ["Batches", "/admin/academics/batches"],
                ["notes","/admin/academics/notes"],
                ["Quizzes","/admin/academics/quizzes"],
                ["LeaderBoard","/admin/academics/leaderboard"],
                ["Attendance","/admin/academics/attendance"],
              
              ].map(([label, path]) => (
                <NavLink
                  key={path}
                  to={path}
                  className="sidebar-sublink"
                  onClick={handleCloseOnMobile}
                >
                  {label}
                </NavLink>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <NavLink
          to="/admin/attendance"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Attendance
        </NavLink>

        <NavLink
          to="/admin/exams"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Exams
        </NavLink>

        <NavLink
          to="/admin/fees"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Fees
        </NavLink>

        <NavLink
          to="/admin/settings"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Settings
        </NavLink>
      </nav>
    </motion.aside>
  );
};

export default Sidebar;
