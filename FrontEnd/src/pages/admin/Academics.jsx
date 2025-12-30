import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "../../Styles/admin/Academics.css";

const academicModules = [
  {
    title: "Streams",
    desc: "Manage academic streams",
    path: "/admin/academics/streams",
  },
  {
    title: "Standards",
    desc: "Manage classes and streams",
    path: "/admin/academics/standards",
  },
  {
    title: "Subjects",
    desc: "Create and assign subjects",
    path: "/admin/academics/subjects",
  },
  {
    title: "Timetable",
    desc: "Class-wise scheduling",
    path: "/admin/academics/timetable",
  },
  {
    title: "Batches",
    desc: "Batch management",
    path: "/admin/academics/batches",
  },
];

const Academics = () => {
  const navigate = useNavigate();

  return (
    <div className="academics-page">
      <div className="academics-header">
        <h1>Academics</h1>
        <p>Manage academic structure and scheduling</p>
      </div>

      <div className="academics-grid">
        {academicModules.map((item, index) => (
          <motion.div
            key={index}
            className="academics-card"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(item.path)}
          >
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Academics;
