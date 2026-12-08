import axios from "axios";

export const SERVER_URL = import.meta.env.VITE_API_URL || "https://sahulat-app-six.vercel.app";

const api = axios.create({ baseURL: SERVER_URL + "/api" });

// Attach the saved token to every request
api.interceptors.request.use(function (config) {
  const token = localStorage.getItem("sahulat_token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

// Turns any axios error into a simple message for the screen
export function errorText(err) {
  if (err.response && err.response.data && err.response.data.message) {
    return err.response.data.message;
  }
  return err.message || "Something went wrong";
}

export default api;
