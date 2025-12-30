
import Navbar from "../../components/common/Navbar";

import Hero from "../../components/Landing/Hero"
import Features from "../../components/Landing/Features"
import About from "../../components/Landing/About"
import Contact from "../../components/Landing/Contact"
import Footer from "../../components/Landing/Footer"
import AppContext from "../../context/Appcontext";
import { useContext } from "react";


const Home = () => {
  

  return (
    <>
    
      <Navbar />

      <section className="hero" id="home">
        
        <Hero/>
        
        
      </section>
      <Features/>
      <About/>
      <Contact/>
      <Footer/>
    </>
  );
};

export default Home;
