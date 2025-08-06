

import { getNetworkErrorMessage } from './networkUtils';

/**
 * Types d'erreurs pour une gestion plus fine.
 */
export const ErrorType = {
  NETWORK: 'NETWORK',
  TIMEOUT: 'TIMEOUT',
  SERVER: 'SERVER',
  CLIENT: 'CLIENT',
  AUTHENTICATION: 'AUTHENTICATION',
  UNKNOWN: 'UNKNOWN',
};

/**
 * Tente d'extraire un message d'erreur lisible à partir de la réponse de l'API.
 * Gère les différents formats de réponse d'erreur de Django REST Framework.
 * @param {object} data - L'objet `data` de la réponse d'erreur d'Axios.
 * @returns {string|null} Le message d'erreur trouvé, ou null.
 */
const extractApiErrorMessage = (data) => {
  if (!data) return null;

  // Format standard: { "detail": "Message" }
  if (typeof data.detail === 'string') {
    return data.detail;
  }

  // Format d'erreur de validation: { "field_name": ["Message"] }
  // On prend le premier message de la première clé.
  if (typeof data === 'object' && !Array.isArray(data)) {
    const firstKey = Object.keys(data)[0];
    if (firstKey && Array.isArray(data[firstKey]) && data[firstKey].length > 0) {
      return data[firstKey][0];
    }
  }
  
  // Format: { "error": "Message" } ou { "message": "Message" }
  if (typeof data.error === 'string') {
    return data.error;
  }
  if (typeof data.message === 'string') {
    return data.message;
  }

  // Si `data` est une chaîne directement
  if (typeof data === 'string') {
    return data;
  }

  return null;
};


/**
 * Journalise une erreur avec des détails contextuels.
 * @param {Error} error - L'objet d'erreur.
 * @param {string} context - Le contexte.
 */
const logError = (error, context = 'general') => {
  console.error(`[${context}] - Erreur capturée:`, {
    message: error.message,
    isNetworkError: error.isNetworkError || false,
    responseStatus: error.response?.status,
    responseData: error.response?.data,
    requestUrl: error.config?.url,
  });
};

/**
 * Analyse une erreur et la classifie, puis retourne un objet d'erreur structuré.
 *
 * @param {Error} error - L'objet d'erreur (souvent de Axios).
 * @param {string} [context='general'] - Le contexte de l'erreur.
 * @returns {{type: string, message: string, status: number|null, isCritical: boolean}}
 */
export const handleError = (error, context = 'general') => {
  logError(error, context);

  if (error.isNetworkError || error.code === 'ECONNABORTED' || error.message.includes('Network Error')) {
    const message = getNetworkErrorMessage(error);
    const type = error.code === 'ECONNABORTED' ? ErrorType.TIMEOUT : ErrorType.NETWORK;
    return { type, message, status: null, isCritical: true };
  }

  if (error.response) {
    const { status, data } = error.response;
    const apiMessage = extractApiErrorMessage(data);

    if (status === 401) {
      return {
        type: ErrorType.AUTHENTICATION,
        message: apiMessage || "Identifiants incorrects ou session expirée.",
        status,
        isCritical: false,
      };
    }
    if (status >= 400 && status < 500) {
      return {
        type: ErrorType.CLIENT,
        message: apiMessage || `Une erreur client est survenue (code: ${status}).`,
        status,
        isCritical: false,
      };
    }
    if (status >= 500) {
      return {
        type: ErrorType.SERVER,
        message: apiMessage || "Un problème est survenu sur nos serveurs. Veuillez réessayer plus tard.",
        status,
        isCritical: true,
      };
    }
  }

  return {
    type: ErrorType.UNKNOWN,
    message: "Une erreur inconnue est survenue. Vérifiez votre connexion ou la configuration.",
    status: null,
    isCritical: true,
  };
};

/**
 * Affiche une alerte à l'utilisateur.
 * @deprecated Préférer un système de Toast/Snackbar non bloquant.
 * @param {string} title - Le titre de l'alerte.
 * @param {string} message - Le message de l'alerte.
 */
export const showErrorAlert = (title, message) => {
  const { Alert } = require('react-native');
  Alert.alert(title, message);
};''
