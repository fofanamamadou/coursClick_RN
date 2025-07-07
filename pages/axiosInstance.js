import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationService from '../navigation/NavigationService';
import { checkConnectivityBeforeRequest, getNetworkErrorMessage } from '../utils/networkUtils';

const BASE_URL = "http://192.168.1.15:8000/api/v1/";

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

// Intercepteur de requête avec vérification de connectivité
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      // Vérifier la connectivité avant chaque requête
      await checkConnectivityBeforeRequest();
      
      const accessToken = await AsyncStorage.getItem("access_token");
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    } catch (error) {
      // Si pas de connectivité, rejeter avec un message clair
      const networkError = new Error(getNetworkErrorMessage(error));
      networkError.isNetworkError = true;
      return Promise.reject(networkError);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Gestion des erreurs de réseau
    if (error.isNetworkError || !error.response) {
      const networkError = new Error(getNetworkErrorMessage(error));
      networkError.isNetworkError = true;
      return Promise.reject(networkError);
    }

    // Si l'erreur n'est pas 401 ou la requête a déjà été retentée
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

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
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
