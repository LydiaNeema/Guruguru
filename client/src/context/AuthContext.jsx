"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiLogin, clearToken, fetchMe, getToken, setToken, UNAUTHORIZED_EVENT } from "@/src/utils/adminApi";

const AuthContext = createContext(null);

/**
 * Keeps track of who is logged in.
 * status: "loading" (checking the saved token) | "in" | "out"
 */
export function AuthProvider({ children }) {
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);

  // On first load: if a token was saved, ask the server whether it is still good
  useEffect(() => {
    let cancelled = false;
    if (!getToken()) {
      setStatus("out");
      return undefined;
    }
    fetchMe()
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setStatus("in");
      })
      .catch(() => {
        if (cancelled) return;
        clearToken();
        setStatus("out");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Any request the server rejects with "please log in" ends the session
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      setStatus("out");
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await apiLogin(email, password);
    setToken(data.access_token);
    setUser(data.user);
    setStatus("in");
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setStatus("out");
  }, []);

  const value = useMemo(() => ({ status, user, login, logout }), [status, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
