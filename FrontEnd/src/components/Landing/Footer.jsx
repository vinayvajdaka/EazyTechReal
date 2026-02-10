import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import "./Footer.css";

const Footer = () => {
  const ref = useRef(null);

  const inView = useInView(ref, {
    margin: "-120px 0px -120px 0px",
    amount: 0.3
  });

  return (
    <motion.footer
      ref={ref}
      className="footer"
      initial={{ opacity: 0, y: 40 }}
      animate={{
        opacity: inView ? 1 : 0,
        y: inView ? 0 : 40
      }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="footer-container">

        {/* BRAND */}
        <div className="footer-brand">
          <img src="/logo.png" alt="EazyTech" />
          <p>
            Simplifying education management through modern technology.
          </p>

          {/* SOCIAL ICONS */}
          <div className="footer-socials">
            <a href="#" aria-label="Instagram" className="social-icon">
              <i className="fa-brands fa-instagram"></i>
            </a>
            <a href="#" aria-label="LinkedIn" className="social-icon">
              <i className="fa-brands fa-linkedin-in"></i>
            </a>
            <a href="#" aria-label="Twitter" className="social-icon">
              <i className="fa-brands fa-x-twitter"></i>
            </a>
            <a href="#" aria-label="GitHub" className="social-icon">
              <i className="fa-brands fa-github"></i>
            </a>
          </div>
        </div>

        {/* LINKS */}
        <div className="footer-links">
          <h4>Quick Links</h4>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          
        </div>

        {/* CONTACT */}
        <div className="footer-contact">
          <h4>Contact</h4>
          <span> Email: support@eazytech.com</span>
            <span>📍 Ambawadi, Sardarnagar Airport </span>
  <span>Near G-Traffic Police Station, Ahmedabad – 382475</span>
  <span>📞 +91 97271 59269</span>
        </div>

      </div>

      {/* BOTTOM */}
      <div className="footer-bottom">
        © {new Date().getFullYear()} EazyTech. All rights reserved.
      </div>
    </motion.footer>
  );
};

export default Footer;
