
import { createRoot } from "react-dom/client";

import App from "./App";
import { BrowserRouter as Router } from "react-router-dom";

import "./Styles/Theme.css";
import "./Styles/Global.css";
import "./Styles/Animations.css";



import AppState from "./context/AppState";



createRoot(document.getElementById("root")).render(
  <AppState>
    
      <Router>
        <App />
        
      </Router>
    
  </AppState>
);
