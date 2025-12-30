import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "../../Styles/admin/CreateUser.css";

const roles = [
  { key: "admin", title: "Admin", desc: "System administrator" },
  { key: "student", title: "Student", desc: "Enroll a student" },
  { key: "teacher", title: "Teacher", desc: "Assign teaching staff" },
  { key: "parent", title: "Parent", desc: "Link parent with student" },
];

const CreateUser = () => {
  const navigate = useNavigate();

  const handleSelect = (role) => {
    navigate(`/admin/users/create/${role}`);
  };

  return (
    <div className="choose-user-page">
      <div className="choose-header">
        <h1>Create User</h1>
        <p>Select the type of user you want to create</p>
      </div>

      <div className="role-grid">
        {roles.map((role) => (
          <motion.div
            key={role.key}
            className="role-card"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSelect(role.key)}
          >
            <h3>{role.title}</h3>
            <p>{role.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CreateUser;
