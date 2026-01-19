import { FiUser, FiX, FiChevronDown } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import "../../Styles/admin/Sidebar.css";

const Sidebar = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [academicsOpen, setAcademicsOpen] = useState(
    location.pathname.startsWith("/admin/academics")
  );

  // close sidebar only on mobile
  const handleCloseOnMobile = () => {
    if (window.innerWidth < 768) {
      setOpen(false);
    }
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
          <FiX className="close-btn" onClick={() => setOpen(false)} />
        </div>
      </div>

      {/* LINKS */}
      <nav className="sidebar-nav">
        <NavLink to="/admin/dashboard" className="sidebar-link" onClick={handleCloseOnMobile}>
          Dashboard
        </NavLink>

        <NavLink to="/admin/users" className="sidebar-link" onClick={handleCloseOnMobile}>
          Users
        </NavLink>

        {/* ===== ACADEMICS DROPDOWN ===== */}
        <div
          className={`sidebar-link sidebar-dropdown ${academicsOpen ? "open" : ""}`}
          onClick={() => setAcademicsOpen((p) => !p)}
        >
          <span>Academics</span>
          <FiChevronDown className={`chevron ${academicsOpen ? "rotate" : ""}`} />
        </div>

        <AnimatePresence>
          {academicsOpen && (
            <motion.div
              className="sidebar-submenu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              {[
                ["Streams", "/admin/academics/streams"],
                ["Standards", "/admin/academics/standards"],
                ["Subjects", "/admin/academics/subjects"],
                ["Timetable", "/admin/academics/timetable"],
                ["Batches", "/admin/academics/batches"],
              ].map(([label, path]) => (
                <motion.div key={path} whileHover={{ x: 6 }}>
                  <NavLink
                    to={path}
                    className="sidebar-sublink"
                    onClick={handleCloseOnMobile}
                  >
                    {label}
                  </NavLink>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <NavLink to="/admin/attendance" className="sidebar-link" onClick={handleCloseOnMobile}>
          Attendance
        </NavLink>

        <NavLink to="/admin/exams" className="sidebar-link" onClick={handleCloseOnMobile}>
          Exams
        </NavLink>

        <NavLink to="/admin/fees" className="sidebar-link" onClick={handleCloseOnMobile}>
          Fees
        </NavLink>

        <NavLink to="/admin/settings" className="sidebar-link" onClick={handleCloseOnMobile}>
          Settings
        </NavLink>
      </nav>
    </motion.aside>
  );
};

export default Sidebar;
