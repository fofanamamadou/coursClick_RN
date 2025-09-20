import AsyncStorage from "@react-native-async-storage/async-storage";

export const setTokens = async (accessToken, refreshToken) => {
  await AsyncStorage.setItem("access_token", accessToken);
  if (refreshToken) {
    await AsyncStorage.setItem("refresh_token", refreshToken);
  }
};

export const getAccessToken = async () => {
  return await AsyncStorage.getItem("access_token");
};

export const getRefreshToken = async () => {
  return await AsyncStorage.getItem("refresh_token");
};

export const clearTokens = async () => {
  await AsyncStorage.removeItem("access_token");
  await AsyncStorage.removeItem("refresh_token");
};
