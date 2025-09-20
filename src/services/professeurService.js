import axiosInstance from "../utils/axiosInstance";

class ProfesseurService {
  /**
  * Récupère tous les horaires d'un professeur pour un jour donné.
  * @param {string} jour - Le jour de la semaine (ex: 'Lundi').
  * @returns {Promise<object>} - Un objet contenant le succès et les données ou l'erreur.
  */
  async getHoraires(jour) {
    try {
      const response = await axiosInstance.get(`horaires/professeur/`, {
        params: { jour },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Erreur lors de la récupération des horaires:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la récupération des horaires.";
      return { success: false, error: errorMessage };
    }
  }

  /**
  * Valide la présence d'un professeur pour un cours donné.
  * @param {number} planningId - L'ID du planning à valider.
  * @returns {Promise<object>} - Un objet contenant le succès et le message ou l'erreur.
  */
  async validerCours(planningId) {
    try {
      const response = await axiosInstance.put(
        `plannings/valider/${planningId}`
      );
      return {
        success: true,
        message: response.data.message || "Cours validé avec succès.",
      };
    } catch (error) {
      console.error("Erreur lors de la validation du cours:", error);
      const errorMessage =
        error.response?.data?.message || "Erreur lors de la validation du cours.";
      return { success: false, error: errorMessage };
    }
  }

  /**
  * Récupère les plannings du jour de l'utilisateur connecté.
  * @returns {Promise<object>} - Un objet contenant le succès et les données ou l'erreur.
  */
  async getPlanningsToday() {
    try {
      const response = await axiosInstance.get("plannings/professeurOnline");
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Erreur lors de la récupération des plannings du jour:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la récupération des plannings.";
      return { success: false, error: errorMessage };
    }
  }

  /**
  * Récupère le planning de la semaine pour le professeur connecté.
  * @returns {Promise<object>} - Un objet contenant le succès et les données organisées par jour ou l'erreur.
  */
  async getWeekSchedule() {
    try {
      const response = await axiosInstance.get(
        "plannings/professor/week-schedule/"
      );
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Erreur lors de la récupération du planning de la semaine:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la récupération du planning de la semaine.";
      return { success: false, error: errorMessage };
    }
  }

  /**
  * Crée une nouvelle session de présence pour un cours.
  * @param {number} planningId - L'ID du planning.
  * @param {number} latitude - La latitude du professeur.
  * @param {number} longitude - La longitude du professeur.
  * @returns {Promise<object>} - Un objet contenant le succès et les données de la session ou l'erreur.
  */
  async createSessionPresence(planningId, latitude, longitude) {
    try {
      const response = await axiosInstance.post("session/create/", {
        planning_id: planningId,
        latitude,
        longitude,
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Erreur lors de la création de la session de présence:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la création de la session.";
      return { success: false, error: errorMessage };
    }
  }

  /**
  * Liste les présences des étudiants pour le cours en session du jour.
  * @returns {Promise<object>} - Un objet contenant le succès et la liste des présences ou l'erreur.
  */
  async getPresencesToday() {
    try {
      const response = await axiosInstance.get("presences/today/");
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Erreur lors de la récupération des présences:", error);
      const errorMessage =
        error.response?.data?.error || "Erreur lors de la récupération des présences.";
      return { success: false, error: errorMessage };
    }
  }

}

export default new ProfesseurService();