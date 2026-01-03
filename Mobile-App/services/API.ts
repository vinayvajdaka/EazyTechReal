import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API = axios.create({
  baseURL: "http://10.165.107.239:2000/api", // 🔁 CHANGE IP
  headers: {
    "Content-Type": "application/json",
  },
});

//  Attach token automatically to every request
API.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export default API;
