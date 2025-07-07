import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationService from '../navigation/NavigationService';
import jwtDecode from 'jwt-decode';
import axios from '../pages/axiosInstance'; // Importer l'instance d'axios

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);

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
      try {
        const accessToken = await AsyncStorage.getItem('access_token');
        if (accessToken) {
          const decoded = jwtDecode(accessToken);
          const currentTime = Date.now() / 1000;
          
          if (decoded.exp > currentTime) {
            setUserToken(accessToken);
            setIsAuthenticated(true);
            setAuthHeader(accessToken); // Configurer le header au démarrage
          } else {
            // Essayer de rafraîchir le token s'il est expiré
            await refreshToken();
          }
        }
      } catch (error) {
        console.error('Error checking auth state:', error);
        await logout(); // Déconnexion en cas d'erreur
      } finally {
        setIsLoading(false);
      }
    };
    checkAuthState();
  }, []);

  const login = async (tokens) => {
    try {
      await AsyncStorage.setItem('access_token', tokens.access);
      await AsyncStorage.setItem('refresh_token', tokens.refresh);
      setUserToken(tokens.access);
      setIsAuthenticated(true);
      setAuthHeader(tokens.access); // Configurer le header après le login
      NavigationService.navigate('Main'); // Rediriger après le login
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
      setUserToken(null);
      setIsAuthenticated(false);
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