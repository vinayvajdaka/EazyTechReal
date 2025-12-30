import {Navigate, Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { useContext } from "react";
import AppContext from "../context/Appcontext";
import "../Styles/admin/adminLayout.css"
import Sidebar from "../pages/admin/Sidebar";
import { useState } from "react";


const AdminLayout = () => {
  
    const [open, setOpen] = useState(false);

    const { token, isVerified } = useContext(AppContext);

  
  // if (!token || !isVerified) {
  //   return <Navigate to="/admin/login" replace />;
  // }

  
 return (
    <div className="admin-layout">
      <Sidebar open={open} setOpen={setOpen} />

      <main className="admin-main">
        {/* Mobile menu button */}
        <button className="menu-btn" onClick={() => setOpen(true)}>
          ☰
        </button>

        <Outlet />
      </main>
    </div>
  );
};




export default AdminLayout;
