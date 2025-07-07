import { useState, useEffect } from 'react';
import { addNetworkListener, getNetworkState } from '../utils/networkUtils';

export const useNetworkStatus = () => {
  const [networkState, setNetworkState] = useState(getNetworkState());

  useEffect(() => {
    const unsubscribe = addNetworkListener((state) => {
      setNetworkState(state);
    });

    return unsubscribe;
  }, []);

  return {
    ...networkState,
    // Méthodes utilitaires
    isOnline: networkState.isConnected,
    isOffline: !networkState.isConnected,
    connectionQuality: networkState.isConnected 
      ? (networkState.isWifi ? 'excellent' : 'good') 
      : 'none',
    // Messages d'état
    statusMessage: networkState.isConnected 
      ? `Connecté via ${networkState.connectionType}`
      : 'Aucune connexion internet',
    // Couleurs pour l'interface
    statusColor: networkState.isConnected ? '#4CAF50' : '#F44336',
    // Icônes
    statusIcon: networkState.isConnected 
      ? (networkState.isWifi ? 'wifi' : 'signal-cellular-4-bar')
      : 'wifi-off'
  };
};

export default useNetworkStatus; 