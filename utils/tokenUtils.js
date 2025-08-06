// Fonction pour recuperer l'id de l'utilisateur

import AsyncStorage from '@react-native-async-storage/async-storage';

export const getUserIdFromToken = async () => {
  try {
    const token = await AsyncStorage.getItem('access_token');
    if (!token) throw new Error('Token non trouvé');
    const payload = token.split('.')[1];
    const decodedPayload = JSON.parse(
      decodeURIComponent(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
          .split('')
          .map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join('')
      )
    );
    if (!decodedPayload.user_id) throw new Error('user_id non trouvé dans le token');
    return decodedPayload.user_id;
  } catch (error) {
    console.error('Erreur lors du décodage du token:', error);
    throw error;
  }
}; 