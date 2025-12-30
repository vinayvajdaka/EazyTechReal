import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import "./Features.css";

const features = [
  {
    title: "Student Management",
    desc: "Manage student profiles, attendance, and academic records in one unified system."
  },
  {
    title: "Teacher Dashboard",
    desc: "Dedicated dashboards for teachers to manage classes, content, and assessments."
  },
  {
    title: "Attendance Tracking",
    desc: "Automated attendance with real-time insights and performance correlation."
  },
  {
    title: "Assignments & Notes",
    desc: "Centralized sharing of notes, assignments, and learning materials."
  },
  {
    title: "Performance Analytics",
    desc: "Visual insights into student progress, strengths, and improvement areas."
  },
  {
    title: "Admin Control Panel",
    desc: "Full administrative control over users, roles, classes, and system data."
  }
];

const FeatureCard = ({ title, desc, index }) => {
  const ref = useRef(null);

  const isInView = useInView(ref, {
    margin: "-120px 0px -120px 0px", // ✅ FIXED
    amount: 0.3
  });

  return (
    <motion.div
      ref={ref}
      className="feature-card"
      initial={{ opacity: 0, y: 40 }}
      animate={{
        opacity: isInView ? 1 : 0,
        y: isInView ? 0 : 40
      }}
      transition={{
        duration: 0.6,
        delay: index * 0.05,
        ease: "easeOut"
      }}
    >
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.div>
  );
};

const Features = () => {
  const headerRef = useRef(null);

  const headerInView = useInView(headerRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.6
  });

  return (
    <section className="features-section" id="features">
      <div className="features-container">

        {/* Header */}
        <motion.div
          ref={headerRef}
          className="features-header"
          initial={{ opacity: 0, y: 30 }}
          animate={{
            opacity: headerInView ? 1 : 0,
            y: headerInView ? 0 : 30
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2>Designed for Modern Education</h2>
          <p>
            Everything you need to manage students, teachers, classes, and
            administration — seamlessly.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="features-grid">
          {features.map((item, i) => (
            <FeatureCard
              key={i}
              index={i}
              title={item.title}
              desc={item.desc}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default Features;
