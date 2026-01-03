import axios from "axios";

const API = axios.create({
  baseURL: "http://10.165.107.45:2000/api", // 🔁 CHANGE IP
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
