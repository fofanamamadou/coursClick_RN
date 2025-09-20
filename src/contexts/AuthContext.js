import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import AuthService from "../services/authService";
import { getAccessToken, clearTokens } from "../utils/authStorage";
import { setAuthToken, setLogoutUser } from "../utils/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await AuthService.logout();
    } finally {
      await clearTokens();
      setAuthToken(null);
      setUser(null);
      setRoles([]);
      setIsAuthenticated(false);
    }
  }, []);

  useEffect(() => {
    setLogoutUser(logout);
    const initializeAuth = async () => {
      try {
        const accessToken = await getAccessToken();
        if (accessToken) {
          setAuthToken(accessToken);
          const profileResponse = await AuthService.getProfile();
          if (profileResponse.success) {
            setUser(profileResponse.data);
            setRoles(profileResponse.data.roles || []);
            setIsAuthenticated(true);
          } else {
            await logout();
          }
        }
      } catch (error) {
        console.error("Auth initialization failed:", error);
        await logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const result = await AuthService.userLogin(email, password);

    if (result.success) {
      const accessToken = await getAccessToken();
      setAuthToken(accessToken);
      setUser(result.data);
      setRoles(result.data.roles || [result.data.user_type]); // fallback
      setIsAuthenticated(true);
    }

    return result;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        isAuthenticated,
        isLoading,
        login,
        logout,
        isProfessor: roles.includes("PROFESSOR"),
        isStudent: roles.includes("STUDENT"),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};