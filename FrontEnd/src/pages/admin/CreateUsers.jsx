import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  GraduationCap,
  User,
  Users,
} from "lucide-react";
import "../../Styles/admin/CreateUser.css";

const roles = [
  {
    key: "admin",
    title: "Admin",
    desc: "System administrator",
    icon: <ShieldCheck size={28} />,
  },
  {
    key: "student",
    title: "Student",
    desc: "Enroll a student",
    icon: <GraduationCap size={28} />,
  },
  {
    key: "teacher",
    title: "Teacher",
    desc: "Assign teaching staff",
    icon: <User size={28} />,
  },
  {
    key: "parent",
    title: "Parent",
    desc: "Link parent with student",
    icon: <Users size={28} />,
  },
];

const CreateUser = () => {
  const navigate = useNavigate();

  return (
    <div className="choose-user-page">
      <div className="choose-header">
        <h1>Create User</h1>
        <p>Select the type of user</p>
      </div>

      <div className="role-icon-grid">
        {roles.map((role) => (
          <motion.div
            key={role.key}
            className={`role-tile role-${role.key}`}
            whileTap={{ scale: 0.97 }}
            onClick={() =>
              navigate(`/admin/users/create/${role.key}`)
            }
          >
            <div className="role-icon">{role.icon}</div>
            <h3>{role.title}</h3>
            <span>{role.desc}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CreateUser;