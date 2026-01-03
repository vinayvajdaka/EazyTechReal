import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { BACKEND_URL } from "@/app/config/env";

const API = axios.create({
  baseURL: `${BACKEND_URL}/api`, // 🔁 CHANGE IP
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
