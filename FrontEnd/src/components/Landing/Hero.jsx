import React from 'react'
import { motion } from "framer-motion";
import "./Hero.css"

const Hero = () => {
  return (
   <motion.div
          className="hero-content"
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
            className="hero-tagline"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            A unified platform for learning, teaching, and academic management —
            designed for the modern education ecosystem.
          </motion.p>

          {/* ACTIONS */}
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.button
              className="btn-primary"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              Get Started
            </motion.button>

            <motion.button
              className="btn-secondary "
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              Learn More
            </motion.button>
          </motion.div>

          {/* DIVIDER */}
          <motion.div
            className="hero-divider"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </motion.div>
  )
}

export default Hero