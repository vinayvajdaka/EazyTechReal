import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import "./Contact.css";

const Contact = () => {
  const leftRef = useRef(null);
  const formRef = useRef(null);

  const leftInView = useInView(leftRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4
  });

  const formInView = useInView(formRef, {
    margin: "-120px 0px -120px 0px",
    amount: 0.4
  });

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
            x: leftInView ? 0 : -40
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2>
            Get in <span>Touch</span>
          </h2>

          <p>
            Have questions, ideas, or want to collaborate?
            Reach out and let’s build the future of education together.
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
            y: formInView ? 0 : 40
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <input type="text" placeholder="Your Name" required />
          <input type="email" placeholder="Your Email" required />
          <textarea placeholder="Your Message" rows="4" required />

          <button type="submit">Send Message</button>
        </motion.form>

      </div>
    </section>
  );
};

export default Contact;
