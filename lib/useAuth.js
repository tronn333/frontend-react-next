import { useState, useEffect, useRef } from "react";
import * as auth from "./auth";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setUser(auth.getUser());

    function handleStorage(e) {
      if (e.key === auth.TOKEN_KEY) {
        // token changed in another tab
        if (!e.newValue) {
          setUser(null);
        } else {
          setUser(auth.getUser());
        }
      }
      if (e.key === auth.USER_KEY) {
        setUser(auth.getUser());
      }
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", handleStorage);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", handleStorage);
      }
    };
  }, []);

  // manage auto-logout timer based on token exp
  useEffect(() => {
    // clear any previous timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const token = auth.getToken();
    if (!token) return;

    const exp = auth.getTokenExpiration(token);
    if (!exp) {
      // no exp claim: do nothing
      return;
    }

    const msUntil = exp * 1000 - Date.now();
    if (msUntil <= 0) {
      // token already expired
      logout();
      return;
    }

    timerRef.current = setTimeout(() => {
      logout();
    }, msUntil);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user]);

  const login = (token, userObj) => {
    auth.setToken(token);
    auth.setUser(userObj);
    setUser(userObj);
  };

  const logout = () => {
    auth.clearToken();
    auth.clearUser();
    setUser(null);
    if (typeof window !== "undefined") {
      try {
        window.location = "/login";
      } catch {}
    }
  };

  return { user, login, logout };
}
