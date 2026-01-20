import { motion, useInView } from "framer-motion";
import { useRef, useState, useContext } from "react";
import { toast } from "react-toastify";
import AppContext from "../../context/Appcontext";
import "./Contact.css";

const Contact = () => {
  const { createInquiry } = useContext(AppContext);

  const leftRef = useRef(null);
  const formRef = useRef(null);

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const leftInView = useInView(leftRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4,
  });

  const formInView = useInView(formRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4,
  });

  /* ================= HANDLERS ================= */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("All fields are required");
      return;
    }

    setLoading(true);

    const res = await createInquiry({
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    });

    if (res?.success) {
      toast.success(res.message || "Message sent successfully");
      setForm({ name: "", email: "", message: "" });
    } else {
      toast.error(res?.message || "Failed to send message");
    }

    setLoading(false);
  };

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        {/* LEFT CONTENT */}
        <motion.div
          ref={leftRef}
          className="contact-content"
          initial={{ opacity: 0, x: -40 }}
          animate={{
            opacity: leftInView ? 1 : 0,
            x: leftInView ? 0 : -40,
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2>
            Get in <span>Touch</span>
          </h2>

          <p>
            Have questions, ideas, or want to collaborate? Reach out and let’s
            build the future of education together.
          </p>

          <div className="contact-info">
            <span>Email: support@eazytech.com</span>
            <span>Location: India</span>
          </div>
        </motion.div>

        {/* FORM */}
        <motion.form
          ref={formRef}
          className="contact-form"
          initial={{ opacity: 0, y: 40 }}
          animate={{
            opacity: formInView ? 1 : 0,
            y: formInView ? 0 : 40,
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            disabled={loading}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
            disabled={loading}
            required
          />

          <textarea
            name="message"
            placeholder="Your Message"
            rows="4"
            value={form.message}
            onChange={handleChange}
            disabled={loading}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Message"}
          </button>
        </motion.form>
      </div>
    </section>
  );
};

export default Contact;
