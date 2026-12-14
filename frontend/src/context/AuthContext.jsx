import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { TOKEN_KEY } from "../api/client";
import { authApi } from "../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const value = useMemo(() => {
    const startSession = ({ token, user: nextUser }) => {
      localStorage.setItem(TOKEN_KEY, token);
      setUser(nextUser);
    };

    return {
      user,
      loading,
      login: async (body) => startSession(await authApi.login(body)),
      register: async (body) => startSession(await authApi.register(body)),
      updateProfile: async (body) => setUser(await authApi.updateProfile(body)),
      logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
