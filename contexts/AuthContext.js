import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationService from '../navigation/NavigationService';
import { jwtDecode } from 'jwt-decode';
import axios from '../pages/axiosInstance'; // Importer l'instance d'axios

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const [userRoles, setUserRoles] = useState([]); 

  // Fonction pour configurer le token dans les headers d'axios
  const setAuthHeader = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  useEffect(() => {
    const checkAuthState = async () => {
      // Force logout on every app start
      await logout();
      setIsLoading(false);
    };
    checkAuthState();
  }, []);

  const login = async (tokens) => {
    try {
      console.log('AuthContext: login function called with tokens:', tokens);
      await AsyncStorage.setItem('access_token', tokens.access);
      await AsyncStorage.setItem('refresh_token', tokens.refresh);
      setUserToken(tokens.access);
      setIsAuthenticated(true);
      setAuthHeader(tokens.access); // Configurer le header après le login

      const decodedToken = jwtDecode(tokens.access);
      console.log('AuthContext: Decoded token:', decodedToken);
      const roles = Array.isArray(decodedToken.roles) ? decodedToken.roles : [];
      console.log('AuthContext: Extracted roles:', roles);
      setUserRoles(roles);


    } catch (error) {
      console.error('AuthContext: Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
      setUserToken(null);
      setIsAuthenticated(false);
      setUserRoles([]); // Réinitialiser le rôle lors de la déconnexion
      setAuthHeader(null); // Supprimer le header après le logout
      NavigationService.navigate('Login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const refreshToken = async () => {
    const refreshTokenValue = await AsyncStorage.getItem('refresh_token');
    if (!refreshTokenValue) {
      await logout();
      throw new Error('No refresh token found');
    }

    try {
      const response = await axios.post('/token/refresh/', {
        refresh: refreshTokenValue,
      });

      const { access } = response.data;
      await AsyncStorage.setItem('access_token', access);
      setUserToken(access);
      setIsAuthenticated(true);
      setAuthHeader(access); // Mettre à jour le header avec le nouveau token

      // Décoder le nouveau token pour obtenir le rôle
      const decodedToken = jwtDecode(access);
      const roles = Array.isArray(decodedToken.roles) ? decodedToken.roles : [];
      setUserRoles(roles);


      return access;
    } catch (error) {
      console.error('Error refreshing token:', error);
      await logout(); // Déconnecter si le refresh échoue
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      isLoading,
      userToken,
      userRoles, // Exposer le rôle de l'utilisateur
      login,
      logout,
      refreshToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 