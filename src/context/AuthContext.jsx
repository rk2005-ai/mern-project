import { createContext, useEffect, useState } from "react";
import { authApi } from "../api/authApi";
import { clearSession, getStoredUser, getToken, setSession } from "../utils/storage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      if (!token) {
        setLoadingAuth(false);
        return;
      }

      try {
        const currentUser = await authApi.getCurrentUser();
        setUser(currentUser);
        setSession(token, currentUser);
      } catch (error) {
        clearSession();
        setToken(null);
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }

    bootstrap();
  }, [token]);

  const value = {
    token,
    user,
    loadingAuth,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === "ADMIN",
    async login(payload) {
      const response = await authApi.login(payload);
      setSession(response.token, response.user);
      setToken(response.token);
      setUser(response.user);
      return response;
    },
    async register(payload) {
      const response = await authApi.register(payload);
      setSession(response.token, response.user);
      setToken(response.token);
      setUser(response.user);
      return response;
    },
    logout() {
      clearSession();
      setToken(null);
      setUser(null);
    },
    async refreshProfile() {
      const currentUser = await authApi.getCurrentUser();
      setSession(token, currentUser);
      setUser(currentUser);
      return currentUser;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
