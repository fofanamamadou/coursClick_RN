import NetInfo from '@react-native-community/netinfo';
import { Alert } from 'react-native';

// État global de la connectivité
let isConnected = true;
let connectionType = null;

// Écouteurs pour les changements de connectivité
const listeners = new Set();

// Initialiser la surveillance de la connectivité
export const initializeNetworkMonitoring = () => {
  // Vérifier l'état initial
  NetInfo.fetch().then(state => {
    isConnected = state.isConnected;
    connectionType = state.type;
    notifyListeners();
  });

  // Écouter les changements de connectivité
  const unsubscribe = NetInfo.addEventListener(state => {
    const wasConnected = isConnected;
    isConnected = state.isConnected;
    connectionType = state.type;

    // Notifier les changements
    if (wasConnected !== isConnected) {
      notifyListeners();
      
      // Afficher une alerte si la connexion est perdue
      if (!isConnected) {
        Alert.alert(
          'Connexion perdue',
          'Vérifiez votre connexion internet et réessayez.',
          [{ text: 'OK' }]
        );
      }
    }
  });

  return unsubscribe;
};

// Obtenir l'état actuel de la connectivité
export const getNetworkState = () => ({
  isConnected,
  connectionType,
  isWifi: connectionType === 'wifi',
  isCellular: connectionType === 'cellular',
  isEthernet: connectionType === 'ethernet',
  isUnknown: connectionType === 'unknown',
  isNone: connectionType === 'none'
});

// Vérifier si l'appareil est connecté
export const isDeviceConnected = () => isConnected;

// Vérifier si c'est une connexion WiFi
export const isWifiConnection = () => connectionType === 'wifi';

// Vérifier si c'est une connexion cellulaire
export const isCellularConnection = () => connectionType === 'cellular';

// Ajouter un écouteur de changement de connectivité
export const addNetworkListener = (callback) => {
  listeners.add(callback);
  return () => listeners.delete(callback);
};

// Notifier tous les écouteurs
const notifyListeners = () => {
  const networkState = getNetworkState();
  listeners.forEach(callback => {
    try {
      callback(networkState);
    } catch (error) {
      console.error('Erreur dans le callback de réseau:', error);
    }
  });
};

// Vérifier la connectivité avant une requête réseau
export const checkConnectivityBeforeRequest = async () => {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    throw new Error('Aucune connexion internet disponible');
  }
  return state;
};

// Obtenir des informations détaillées sur la connexion
export const getDetailedNetworkInfo = async () => {
  const state = await NetInfo.fetch();
  return {
    isConnected: state.isConnected,
    type: state.type,
    isInternetReachable: state.isInternetReachable,
    isWifiEnabled: state.isWifiEnabled,
    isLocationEnabled: state.isLocationEnabled,
    details: state.details
  };
};

// Vérifier la qualité de la connexion
export const getConnectionQuality = () => {
  if (!isConnected) return 'none';
  if (connectionType === 'wifi') return 'good';
  if (connectionType === 'cellular') return 'moderate';
  return 'unknown';
};

// Message d'erreur personnalisé selon le type de connexion
export const getNetworkErrorMessage = (error) => {
  if (!isConnected) {
    return 'Aucune connexion internet disponible. Vérifiez votre connexion et réessayez.';
  }
  
  if (error?.message?.includes('Network Error')) {
    return 'Erreur de connexion réseau. Vérifiez votre connexion internet.';
  }
  
  if (error?.message?.includes('timeout')) {
    return 'La requête a expiré. Vérifiez votre connexion internet.';
  }
  
  return 'Erreur de connexion. Veuillez réessayer.';
}; 