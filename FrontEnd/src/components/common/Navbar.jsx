import { useState, useEffect } from "react";
import AOS from "aos";
import "./Navbar.css";
import { Link } from "react-router-dom";

const sections = ["home", "features", "about", "contact"];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    AOS.refresh();
  }, []);

  // SCROLL SPY
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-50% 0px -40% 0px"
      }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header
      className="navbar"
      data-aos="fade-down"
      data-aos-duration="700"
      data-aos-easing="ease-out-cubic"
    >
      <div className="nav-inner">
        {/* Logo */}
        <div className="nav-logo">
          <img src="/logo.png" alt="EazyTech" />
        </div>

        {/* Desktop links */}
        <nav className="nav-links">
          <a href="#home" className={active === "home" ? "active" : ""}>
            Home
          </a>
          <a href="#features" className={active === "features" ? "active" : ""}>
            Features
          </a>
          <a href="#about" className={active === "about" ? "active" : ""}>
            About
          </a>
          <a href="#contact" className={active === "contact" ? "active" : ""}>
            Contact
          </a>
        </nav>

        {/* Admin */}
        <Link to="/admin/login"className="nav-admin">Admin Panel</Link>

        {/* Hamburger */}
        <div className="hamburger" onClick={() => setOpen(!open)}>
          <span />
          <span />
        </div>
      </div>

      <div className="nav-divider" />

      {/* Mobile menu */}
      {open && (
        <div className="mobile-menu">
          <a href="#home" onClick={() => setOpen(false)}>Home</a>
          <a href="#features" onClick={() => setOpen(false)}>Features</a>
          <a href="#about" onClick={() => setOpen(false)}>About</a>
          <a href="#contact" onClick={() => setOpen(false)}>Contact</a>
          <Link to="/admin/login" className="mobile-admin" onClick={() => setOpen(false)}>
            Admin Panel 
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
