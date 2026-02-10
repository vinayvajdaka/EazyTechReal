import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import "./Features.css";

const features = [
  {
    title: "Dedicated Student Mobile App",
    desc: "Students get a personal mobile app to check attendance, view assignments and notes, and stay updated with daily class activities."
  },
  {
    title: "Parent App for Transparency",
    desc: "Parents can easily track their child’s attendance, fee status, and academic updates through a simple and secure mobile app."
  },
  {
    title: "Leaderboard & Motivation System",
    desc: "A point-based leaderboard motivates students to stay regular, disciplined, and competitive in a healthy learning environment."
  },
  {
    title: "Digital Attendance Management",
    desc: "Attendance is recorded digitally, helping students stay consistent while giving parents clear visibility."
  },
  {
    title: "Assignments & Study Materials",
    desc: "Notes and assignments are shared digitally so students never miss important lessons or revision material."
  },
  {
    title: "Strong Teaching with Personal Attention",
    desc: "Experienced teachers focus on concept clarity and personal guidance to help every student improve confidently."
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
         <h2>More Than Just Tuition Classes</h2>
<p>
  Our tuition goes beyond classroom teaching by using a smart mobile app
  that keeps students motivated and parents informed all in one place.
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
