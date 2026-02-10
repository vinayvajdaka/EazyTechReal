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
  About <span>Jacky Group Tuition Classes</span>
</h2>

         <p>
  Jacky Group Tuition Classes has been guiding students with
  dedicated teaching, clear concepts, and personal attention.
  We focus on understanding  not rote learning.
</p>

<p>
  From school students to college courses like B.Com, M.Com,
  BBA and MBA, we help learners build strong academic foundations
  and confidence in every subject.
</p>

<p>
  Along with classroom teaching, we support students and parents
  through our mobile app  making attendance, fees, and progress
  simple, transparent, and stress-free.
</p>
        </motion.div>

        {/* RIGHT STATS */}
        <div className="about-stats">
          {[
  {
    title: "Personal Attention",
    desc: "Small batches and focused guidance so no student is left behind."
  },
  {
    title: "Strong Academic Results",
    desc: "Concept clarity, regular practice, and continuous improvement."
  },
  {
    title: "Experienced Teaching",
    desc: "Clear explanations, exam-oriented teaching, and doubt-solving support."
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
