import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const TOKEN_KEY = "token"; // axios.js-এ যে নামে আছে সেটাই

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // পাতা reload হলে token দিয়ে আবার যাচাই
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api.get("/user")
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  // payload = { login, password, portal }
  const login = async (payload) => {
    const res = await api.post("/login", payload);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // token আগেই অচল হলেও লগআউট হবে
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  // পাসওয়ার্ড বদলের পর ব্যবহারকারীর তথ্য হালনাগাদ
  const refreshUser = async () => {
    const res = await api.get("/user");
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);