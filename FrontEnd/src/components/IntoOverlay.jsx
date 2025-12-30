import { useEffect, useState } from "react";
import "./IntroOverlay.css";

const IntroOverlay = ({ onFinish }) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // 🔒 LOCK SCROLL
    document.body.style.overflow = "hidden";

    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 2000);

    const endTimer = setTimeout(() => {
      //  UNLOCK SCROLL
      document.body.style.overflow = "auto";
      onFinish();
    }, 3000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
      document.body.style.overflow = "auto";
    };
  }, [onFinish]);

  return (
    <div className={`intro-overlay ${fadeOut ? "fade-out" : ""}`}>
      <div className="intro-content">
        <div className="intro-logo">EazyTech</div>
        <p className="intro-line">
          When Education Meets Modern Technology
        </p>
      </div>
    </div>
  );
};

export default IntroOverlay;
