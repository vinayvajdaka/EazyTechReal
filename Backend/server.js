// Server entry point
import "dotenv/config"
import { connectDB } from "./Src/config/db.js";
import app from "./Src/app.js";







const PORT = process.env.PORT || 5000;

connectDB(); // Connect to MongoDB first

app.listen(PORT, () => {
  console.log(` Server running on port : ${PORT}`);
  
});


 






         