import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "../Api/Client.jsx";
import { getJwtRemainingMs, isJwtExpired, parseJwt } from "./jwt.jsx";

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

function readValidStoredAuth() {
  try {
    const raw = localStorage.getItem("auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const token = parsed?.token;
    if (!token || isJwtExpired(token)) {
      localStorage.removeItem("auth");
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem("auth");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readValidStoredAuth);

  const logout = useCallback(() => {
    localStorage.removeItem("auth");
    setAuth(null);
  }, []);

  const save = useCallback((data) => {
    const token = data?.token;
    if (!token || isJwtExpired(token)) {
      throw new Error("Invalid or expired JWT received from server.");
    }
    const payload = parseJwt(token) || {};
    const normalized = {
      token,
      user: data?.user ?? {
        id: payload.sub ?? payload.nameid ?? null,
        email: payload.email ?? null,
        fullName: payload.full_name ?? payload.unique_name ?? payload.name ?? null,
        title: payload.title ?? null,
      },
    };
    localStorage.setItem("auth", JSON.stringify(normalized));
    setAuth(normalized);
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    save(res);
  };

  const signup = async (data) => {
    const res = await authApi.signup(data);
    save(res);
  };

  // Auto-logout right when the JWT's `exp` timestamp passes
  useEffect(() => {
    const token = auth?.token;
    if (!token) return;

    if (isJwtExpired(token)) {
      logout();
      return;
    }

    const remainingMs = getJwtRemainingMs(token);
    if (remainingMs === null) return;

    const timer = setTimeout(() => {
      logout();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }, remainingMs);

    return () => clearTimeout(timer);
  }, [auth?.token, logout]);

  // Sync logout/login across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "auth") {
        setAuth(readValidStoredAuth());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const token = auth?.token && !isJwtExpired(auth.token) ? auth.token : null;
  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{
        user: isAuthenticated ? auth.user ?? null : null,
        token,
        isAuthenticated,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}