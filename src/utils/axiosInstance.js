import axios from "axios";
import { getRefreshToken, setTokens, clearTokens } from "./authStorage"; // authStorage.js à créer

const axiosInstance = axios.create({
  baseURL: "http://10.0.2.2:8000/api/v1/",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

let logoutUser; // Pour stocker la fonction de déconnexion

export const setLogoutUser = (logout) => {
  logoutUser = logout;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          if (logoutUser) logoutUser();
          return Promise.reject(error);
        }

        const response = await axios.post(
          "http://10.0.2.2:8000/api/v1/auth/refresh/",
          { refresh_token: refreshToken }
        );

        const { access_token, refresh_token } = response.data;
        await setTokens(access_token, refresh_token);
        axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        if (logoutUser) logoutUser();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const setAuthToken = (token) => {
  if (token) {
    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axiosInstance.defaults.headers.common["Authorization"];
  }
};

export default axiosInstance;