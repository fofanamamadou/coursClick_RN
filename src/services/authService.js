import axiosInstance from "../utils/axiosInstance";
import { setTokens, getRefreshToken, clearTokens } from "./authStorage";

class AuthService {
  async userLogin(email, password) {
    try {
      const response = await axiosInstance.post("auth/user/login/", {
        email: email.trim(),
        password,
      });

      const { access_token, refresh_token, ...userData } = response.data;

      await setTokens(access_token, refresh_token);

      return {
        success: true,
        data: {
          ...userData.user,
          user_type: userData.user_type,
          roles: userData.roles || [],
          permissions: userData.permissions,
          is_admin: true,
          is_superuser: userData.user.is_superuser,
          is_staff: userData.user.is_staff,
        },
        message: "Connexion réussie",
      };
    } catch (error) {
      console.error("Erreur connexion:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la connexion";
      return { success: false, error: errorMessage };
    }
  }

  async logout() {
    try {
      const refreshToken = await getRefreshToken();

      if (refreshToken) {
        await axiosInstance.post("auth/logout/", {
          refresh_token: refreshToken,
        });
      }
    } catch (error) {
      console.error("Erreur logout:", error);
    } finally {
      await clearTokens();
    }
  }

  async getProfile() {
    try {
      const response = await axiosInstance.get("auth/profile/");
      const userData = {
        ...response.data.user,
        user_type: response.data.user_type,
        roles: response.data.roles || [],
        permissions: response.data.permissions,
      };
      return { success: true, data: userData };
    } catch (error) {
      console.error("Erreur récupération profil:", error);
      return {
        success: false,
        error:
          error.response?.data?.error ||
          "Erreur lors de la récupération du profil",
      };
    }
  }

  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axiosInstance.post("auth/change-password/", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      return {
        success: true,
        message:
          response.data.message || "Mot de passe modifié avec succès",
      };
    } catch (error) {
      console.error("Erreur changement mot de passe:", error);
      return {
        success: false,
        error:
          error.response?.data?.error ||
          "Erreur lors du changement de mot de passe",
      };
    }
  }

  async forgotPassword(email) {
    try {
      const response = await axiosInstance.post("auth/forgot-password/", {
        email: email.trim(),
      });
      return {
        success: true,
        message:
          response.data.message ||
          "Un lien de réinitialisation a été envoyé",
      };
    } catch (error) {
      console.error("Erreur demande réinitialisation:", error);
      return {
        success: false,
        error:
          error.response?.data?.error || "Erreur lors de la demande",
      };
    }
  }

  async resetPassword(uidb64, token, newPassword) {
    try {
      const response = await axiosInstance.post("auth/reset-password/", {
        uidb64,
        token,
        new_password: newPassword,
      });
      return {
        success: true,
        message:
          response.data.message ||
          "Mot de passe réinitialisé avec succès",
      };
    } catch (error) {
      console.error("Erreur réinitialisation mot de passe:", error);
      return {
        success: false,
        error:
          error.response?.data?.error ||
          "Erreur lors de la réinitialisation",
      };
    }
  }
}

export default new AuthService();