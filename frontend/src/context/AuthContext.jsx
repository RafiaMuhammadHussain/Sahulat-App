import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, check if a saved token is still valid
  useEffect(function () {
    const token = localStorage.getItem("sahulat_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(function (res) {
        setUser(res.data.user);
      })
      .catch(function () {
        localStorage.removeItem("sahulat_token");
      })
      .then(function () {
        setLoading(false);
      });
  }, []);

  function saveSession(res) {
    localStorage.setItem("sahulat_token", res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  function login(email, password) {
    return api.post("/auth/login", { email: email, password: password }).then(saveSession);
  }

  function signup(data) {
    return api.post("/auth/signup", data).then(saveSession);
  }

  function logout() {
    localStorage.removeItem("sahulat_token");
    setUser(null);
  }

  // Reloads the user, used after payment or top-up to update the balance
  function refreshUser() {
    return api.get("/auth/me").then(function (res) {
      setUser(res.data.user);
    });
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
