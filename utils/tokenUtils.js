// Fonction pour recuperer l'id de l'utilisateur

import jwtDecode from 'jwt-decode';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getUserIdFromToken = async () => {
  try {
    const token = await AsyncStorage.getItem('access_token');
    if (!token) {
      throw new Error('Token non trouvé');
    }
    
    const decoded = jwtDecode(token);
    return decoded.user_id;
  } catch (error) {
    console.error('Erreur lors du décodage du token:', error);
    throw error;
  }
}; 