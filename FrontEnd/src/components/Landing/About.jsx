import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import "./About.css";

const About = () => {
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  const leftInView = useInView(leftRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4
  });

  const rightInView = useInView(rightRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4
  });

  return (
    <section className="about-section" id="about">
      <div className="about-container">

        {/* LEFT CONTENT */}
        <motion.div
          ref={leftRef}
          className="about-content"
          initial={{ opacity: 0, x: -40 }}
          animate={{
            opacity: leftInView ? 1 : 0,
            x: leftInView ? 0 : -40
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2>
            Built for the <span>Future of Education</span>
          </h2>

          <p>
            EazyTech is designed to simplify and modernize the way educational
            institutions operate. From managing students and teachers to
            tracking performance and communication — everything lives in one
            powerful system.
          </p>

          <p>
            We focus on clarity, efficiency, and scalability so institutions
            can spend less time on administration and more time on education.
          </p>
        </motion.div>

        {/* RIGHT STATS */}
        <div className="about-stats">
          {[
            {
              title: "All-in-One",
              desc: "Single platform for students, teachers & admins"
            },
            {
              title: "Secure",
              desc: "Role-based access & protected data handling"
            },
            {
              title: "Scalable",
              desc: "Built to grow with institutions of any size"
            }
          ].map((item, i) => (
            <StatCard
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

const StatCard = ({ title, desc, index }) => {
  const ref = useRef(null);

  const inView = useInView(ref, {
    margin: "-120px 0px -120px 0px",
    amount: 0.3
  });

  return (
    <motion.div
      ref={ref}
      className="stat-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: inView ? 1 : 0,
        y: inView ? 0 : 30
      }}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
        ease: "easeOut"
      }}
    >
      <h3>{title}</h3>
      <p>{desc}</p>
    </motion.div>
  );
};

export default About;
