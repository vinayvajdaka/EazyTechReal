import { FiUser, FiX } from "react-icons/fi";
import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import "../../Styles/admin/Sidebar.css";

const Sidebar = ({ open, setOpen }) => {
  const navigate = useNavigate();

  // ✅ close sidebar only on mobile
  const handleCloseOnMobile = () => {
    if (window.innerWidth < 768) {
      setOpen(false);
    }
  };

  return (
    <motion.aside
      className="sidebar"
      animate={{ x: open ? 0 : "-100%" }}
      transition={{ duration: 0.3 }}
    >
      {/* TOP SECTION */}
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
        <NavLink
          to="/admin/dashboard"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/users"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Users
        </NavLink>

        <NavLink
          to="/admin/academics"
          className="sidebar-link"
          onClick={handleCloseOnMobile}
        >
          Academics
        </NavLink>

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
