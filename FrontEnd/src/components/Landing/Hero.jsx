import React from "react";
import { motion } from "framer-motion";
import "./Hero.css";

const Hero = () => {
  return (
    <section className="home-hero">
      <motion.div
        className="home-hero-content"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.6 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      >
        {/* HEADING */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.8 }}
        >
          When Education Meets
          <br />
          <span>Modern Technology.</span>
        </motion.h1>

        {/* TAGLINE */}
        <motion.p
          className="home-hero-tagline"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          A smarter way to learn  combining strong teaching,
          personal guidance, and digital tools that help students
          track progress, stay motivated, and perform better.
        </motion.p>

        {/* ACTIONS */}
        <motion.div
          className="home-hero-actions"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <motion.a
            href="#about"
            className="hero-btn-primary"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
          >
            About Us
          </motion.a>

          <motion.a
            href="#contact"
            className="hero-btn-secondary"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
          >
            Contact Us
          </motion.a>
        </motion.div>

        {/* DIVIDER */}
        <motion.div
          className="home-hero-divider"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 1, delay: 0.3 }}
        />
      </motion.div>
    </section>
  );
};

export default Hero;