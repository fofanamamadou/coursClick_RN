import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationService from '../navigation/NavigationService';
import { checkConnectivityBeforeRequest } from '../utils/networkUtils';
import { handleError, ErrorType } from '../utils/errorHandler';

const BASE_URL = "http://192.168.1.32:8000/api/v1/";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 secondes de timeout
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Intercepteur de requête
axiosInstance.interceptors.request.use(
  async (config) => {
    await checkConnectivityBeforeRequest();
    
    const accessToken = await AsyncStorage.getItem("access_token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    // Gérer les erreurs de configuration de la requête
    const handledError = handleError(error, 'axios.interceptor.request');
    return Promise.reject(handledError);
  }
);

// Intercepteur de réponse
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const handledError = handleError(error, 'axios.interceptor.response');

    // Si l'erreur est une erreur d'authentification (401)
    if (handledError.type === ErrorType.AUTHENTICATION && !originalRequest._retry) {
      if (isRefreshing) {
        try {
          const token = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        } catch (err) {
          return Promise.reject(err);
        }
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await AsyncStorage.getItem("refresh_token");
        if (!refreshToken) {
          throw new Error("No refresh token found");
        }

        const response = await axios.post(`${BASE_URL}token/refresh/`, {
          refresh: refreshToken,
        });

        const { access: newAccessToken } = response.data;
        await AsyncStorage.setItem("access_token", newAccessToken);
        
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        processQueue(null, newAccessToken);
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await AsyncStorage.clear();
        NavigationService.reset('Login');
        // Retourner une erreur gérée pour le rafraîchissement
        return Promise.reject(handleError(refreshError, 'axios.token.refresh'));
      } finally {
        isRefreshing = false;
      }
    }

    // Pour toutes les autres erreurs, rejeter l'erreur gérée
    return Promise.reject(handledError);
  }
);

export default axiosInstance;
