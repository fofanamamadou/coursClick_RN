import axiosInstance from "../utils/axiosInstance";

class StudentService {
 /**
 * Récupère les horaires de cours de l'étudiant pour un jour donné.
 * @param {string} jour - Le jour de la semaine (ex: 'Lundi').
 * @returns {Promise<object>} - Un objet contenant le succès et les données ou l'erreur.
 */
 async getHoraires(jour) {
  try {
   const response = await axiosInstance.get(`horaires/etudiant/`, {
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
 * Valide la présence d'un étudiant à un cours en utilisant un code.
 * @param {string} code - Le code de session de présence.
 * @param {number} latitude - La latitude actuelle de l'étudiant.
 * @param {number} longitude - La longitude actuelle de l'étudiant.
 * @returns {Promise<object>} - Un objet contenant le succès et un message ou l'erreur.
 */
 async validatePresence(code, latitude, longitude) {
  try {
   const response = await axiosInstance.post("validate/", {
    code,
    latitude,
    longitude,
   });
   return {
    success: true,
    message: response.data.message || "Présence validée avec succès !",
   };
  } catch (error) {
   console.error("Erreur lors de la validation de la présence:", error);
   const errorMessage =
    error.response?.data?.error || error.response?.data?.message || "Erreur lors de la validation.";
   return { success: false, error: errorMessage };
  }
 }

 /**
 * Récupère l'historique de pointage (présence) de l'étudiant connecté.
 * @returns {Promise<object>} - Un objet contenant le succès et la liste des pointages ou l'erreur.
 */
 async getPointageHistory() {
  try {
   const response = await axiosInstance.get("my-history-pointage/");
   return { success: true, data: response.data };
  } catch (error) {
   console.error("Erreur lors de la récupération de l'historique de pointage:", error);
   const errorMessage =
    error.response?.data?.error || "Erreur lors de la récupération de l'historique.";
   return { success: false, error: errorMessage };
  }
 }

 /**
 * Récupère la liste des absences de l'étudiant connecté.
 * @returns {Promise<object>} - Un objet contenant le succès et la liste des absences ou l'erreur.
 */
 async getAbsences() {
    try {
     const response = await axiosInstance.get("absences/my-absences/");
     return { success: true, data: response.data };
    } catch (error) {
     console.error("Erreur lors de la récupération des absences:", error);
     const errorMessage =
      error.response?.data?.error || "Erreur lors de la récupération des absences.";
     return { success: false, error: errorMessage };
    }
   }
  
   /**
   * Récupère les détails d'une absence spécifique.
   * @param {number} absenceId - L'ID de l'absence à récupérer.
   * @returns {Promise<object>} - Un objet contenant le succès et les détails de l'absence ou l'erreur.
   */
   async getAbsenceDetail(absenceId) {
    try {
     const response = await axiosInstance.get(
      `absences/my-absences/${absenceId}/`
      );
     return { success: true, data: response.data };
    } catch (error) {
     console.error("Erreur lors de la récupération des détails d'absence:", error);
     const errorMessage =
      error.response?.data?.error || "Erreur lors de la récupération des détails d'absence.";
     return { success: false, error: errorMessage };
    }
   }
  
   /**
   * Soumet un justificatif pour une absence.
   * @param {number} absenceId - L'ID de l'absence à justifier.
   * @param {object} justificationData - Les données de justification (ex: { document: File }).
   * @returns {Promise<object>} - Un objet contenant le succès et le message ou l'erreur.
   */
   async justifierAbsence(absenceId, justificationData) {
    try {
     const response = await axiosInstance.post(
      `absences/my-absences/${absenceId}/justifier/`,
      justificationData,
      {
       headers: {
        "Content-Type": "multipart/form-data",
       },
      }
     );
     return {
      success: true,
      message: "Justificatif soumis avec succès.",
      data: response.data,
     };
    } catch (error) {
     console.error("Erreur lors de la soumission du justificatif:", error);
     const errorMessage =
      error.response?.data?.error || "Erreur lors de la soumission du justificatif.";
     return { success: false, error: errorMessage };
    }
   }
  
}

export default new StudentService();