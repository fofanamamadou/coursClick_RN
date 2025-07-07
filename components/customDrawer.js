import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import axios from '../pages/axiosInstance';
import { getUserIdFromToken } from '../utils/tokenUtils';
import NetworkInfo from './NetworkInfo';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CustomDrawer() {
  const navigation = useNavigation();
  const [userData, setUserData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    fonction: '',
    photo: null,
    roles: [],
    classe: null,
    filiere: null,
    modules: [],
    module_details: null,
    classe_details: null,
  });
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  
  // États pour afficher/masquer les mots de passe
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Animation pour les indicateurs de force
  const [strengthAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    getUserData();
  }, []);

  // Animation de la force du mot de passe
  useEffect(() => {
    if (newPassword) {
      Animated.spring(strengthAnim, {
        toValue: getPasswordStrength(newPassword),
        useNativeDriver: false,
      }).start();
    } else {
      strengthAnim.setValue(0);
    }
  }, [newPassword]);

  const getUserData = async () => {
    try {
      const userId = await getUserIdFromToken();
      const response = await axios.get(`users/${userId}`);
      setUserData(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données utilisateur:', error);
      Alert.alert('Erreur', 'Impossible de charger les données utilisateur');
    }
  };

  const getUserStatus = () => {
    if (!userData) return '';
    if (userData.classe_details !== null) {
      return 'Étudiant';
    } else if (userData.classe_details === null) {
      return 'Professeur';
    }
    return '';
  };

  const validatePassword = (password) => {
    const regex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regex.test(password);
  };

  // Fonction pour évaluer la force du mot de passe
  const getPasswordStrength = (password) => {
    if (!password) return 0;
    
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/\d/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    return strength / 5; // Normaliser entre 0 et 1
  };

  // Fonction pour obtenir la couleur de la force du mot de passe
  const getStrengthColor = (strength) => {
    if (strength < 0.4) return '#ff4444';
    if (strength < 0.6) return '#ffaa00';
    if (strength < 0.8) return '#ffff00';
    return '#00ff00';
  };

  // Fonction pour obtenir le texte de la force du mot de passe
  const getStrengthText = (strength) => {
    if (strength < 0.4) return 'Faible';
    if (strength < 0.6) return 'Moyen';
    if (strength < 0.8) return 'Bon';
    return 'Fort';
  };

  const handlePasswordChange = async () => {
    try {
      setPasswordError('');
      
      if (!oldPassword || !newPassword || !confirmPassword) {
        setPasswordError('Tous les champs sont requis');
        return;
      }

      if (!validatePassword(newPassword)) {
        setPasswordError('Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre');
        return;
      }

      if (newPassword !== confirmPassword) {
        setPasswordError('Les mots de passe ne correspondent pas');
        return;
      }

      setLoading(true);
      const response = await axios.post('change-password', {
        old_password: oldPassword,
        new_password: newPassword,
        password_confirm: confirmPassword
      });

      Alert.alert('Succès', 'Mot de passe modifié avec succès');
      setIsPasswordModalVisible(false);
      resetPasswordFields();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Une erreur est survenue';
      setPasswordError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetPasswordFields = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  // Composant pour l'indicateur de force du mot de passe
  const PasswordStrengthIndicator = () => {
    if (!newPassword) return null;

    const strength = getPasswordStrength(newPassword);
    const strengthColor = getStrengthColor(strength);
    const strengthText = getStrengthText(strength);

    return (
      <View style={styles.strengthContainer}>
        <View style={styles.strengthBar}>
          <Animated.View 
            style={[
              styles.strengthFill,
              { 
                width: strengthAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%']
                }),
                backgroundColor: strengthColor
              }
            ]} 
          />
        </View>
        <Text style={[styles.strengthText, { color: strengthColor }]}>
          {strengthText}
        </Text>
      </View>
    );
  };

  // Composant pour les critères de validation
  const PasswordCriteria = () => {
    const criteria = [
      { label: 'Au moins 8 caractères', met: newPassword.length >= 8 },
      { label: 'Au moins une majuscule', met: /[A-Z]/.test(newPassword) },
      { label: 'Au moins un chiffre', met: /\d/.test(newPassword) },
    ];

    return (
      <View style={styles.criteriaContainer}>
        {criteria.map((criterion, index) => (
          <View key={index} style={styles.criterionRow}>
            <MaterialIcons 
              name={criterion.met ? 'check-circle' : 'radio-button-unchecked'} 
              size={16} 
              color={criterion.met ? '#4CAF50' : '#ccc'} 
            />
            <Text style={[styles.criterionText, { color: criterion.met ? '#4CAF50' : '#666' }]}>
              {criterion.label}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const ProfileModal = () => (
    <Modal
      visible={isProfileModalVisible}
      transparent={true}
      animationType="slide"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Mon Profil</Text>
          
          <ScrollView>
            <View style={styles.profileSection}>
              {userData.photo ? (
                <Image 
                  source={{ uri: userData.photo }} 
                  style={styles.profilePhoto} 
                />
              ) : (
                <MaterialIcons name="account-circle" size={80} color="#001b48" />
              )}
              
              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Nom:</Text>
                <Text style={styles.infoValue}>{userData.last_name}</Text>
                
                <Text style={styles.infoLabel}>Prénom:</Text>
                <Text style={styles.infoValue}>{userData.first_name}</Text>
                
                <Text style={styles.infoLabel}>Email:</Text>
                <Text style={styles.infoValue}>{userData.email}</Text>
                
                <Text style={styles.infoLabel}>Téléphone:</Text>
                <Text style={styles.infoValue}>{userData.phone || 'Non renseigné'}</Text>
                
                <Text style={styles.infoLabel}>Fonction:</Text>
                <Text style={styles.infoValue}>{userData.fonction || userData.roles?.[0]?.name}</Text>

                {userData.classe && (
                  <>
                    <Text style={styles.infoLabel}>Classe:</Text>
                    <Text style={styles.infoValue}>{userData.classe.name}</Text>
                  </>
                )}

                {userData.filiere && (
                  <>
                    <Text style={styles.infoLabel}>Filière:</Text>
                    <Text style={styles.infoValue}>{userData.filiere.name}</Text>
                  </>
                )}

                {userData.modules && userData.modules.length > 0 && (
                  <>
                    <Text style={styles.infoLabel}>Modules:</Text>
                    {userData.modules.map((module, index) => (
                      <Text key={index} style={styles.infoValue}>{module.name}</Text>
                    ))}
                  </>
                )}

                {userData.roles && userData.roles.length > 0 && (
                  <>
                    <Text style={styles.infoLabel}>Rôles:</Text>
                    {userData.roles.map((role, index) => (
                      <Text key={index} style={styles.infoValue}>{role.name}</Text>
                    ))}
                  </>
                )}
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[styles.modalButton, styles.closeButton]}
            onPress={() => setIsProfileModalVisible(false)}
          >
            <Text style={styles.buttonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.userSection}>
        <View style={styles.avatarContainer}>
          {userData.photo ? (
            <Image 
              source={{ uri: userData.photo }} 
              style={styles.avatar} 
            />
          ) : (
            <MaterialIcons name="account-circle" size={80} color="#00FFFF" />
          )}
        </View>
        <Text style={styles.userName}>{userData.first_name} {userData.last_name}</Text>
        <Text style={styles.userEmail}>{userData.email}</Text>
        <Text style={styles.userStatus}>{getUserStatus()}</Text>
      </View>

      <View style={styles.menuItems}>
        <TouchableOpacity style={styles.menuItem} onPress={() => setIsPasswordModalVisible(true)}>
          <MaterialIcons name="lock" size={24} color="#fff" />
          <Text style={styles.menuItemText}>Modifier le mot de passe</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <MaterialIcons name="logout" size={24} color="#fff" />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>

      <ProfileModal />

      <Modal
        visible={isPasswordModalVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <MaterialIcons name="lock-reset" size={24} color="#001b48" />
              <Text style={styles.modalTitle}>Modifier le mot de passe</Text>
            </View>
            
            {passwordError ? (
              <View style={styles.errorContainer}>
                <MaterialIcons name="error" size={20} color="#dc3545" />
                <Text style={styles.errorText}>{passwordError}</Text>
              </View>
            ) : null}

            {/* Ancien mot de passe */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ancien mot de passe</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="lock" size={20} color="#4cc6f1" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Entrez votre ancien mot de passe"
                  placeholderTextColor="#999"
                  secureTextEntry={!showOldPassword}
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowOldPassword(!showOldPassword)}
                  style={styles.eyeButton}
                >
                  <Feather name={showOldPassword ? "eye" : "eye-off"} size={20} color="#4cc6f1" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Nouveau mot de passe */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
              <View style={styles.inputContainer}>
                <MaterialIcons name="lock-outline" size={20} color="#4cc6f1" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Entrez votre nouveau mot de passe"
                  placeholderTextColor="#999"
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeButton}
                >
                  <Feather name={showNewPassword ? "eye" : "eye-off"} size={20} color="#4cc6f1" />
                </TouchableOpacity>
              </View>
              <PasswordStrengthIndicator />
              <PasswordCriteria />
            </View>

            {/* Confirmation du mot de passe */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
              <View style={[
                styles.inputContainer,
                confirmPassword && newPassword !== confirmPassword && styles.inputError
              ]}>
                <MaterialIcons name="lock-reset" size={20} color="#4cc6f1" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirmez votre nouveau mot de passe"
                  placeholderTextColor="#999"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                >
                  <Feather name={showConfirmPassword ? "eye" : "eye-off"} size={20} color="#4cc6f1" />
                </TouchableOpacity>
              </View>
              {confirmPassword && newPassword !== confirmPassword && (
                <Text style={styles.validationError}>Les mots de passe ne correspondent pas</Text>
              )}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setIsPasswordModalVisible(false);
                  resetPasswordFields();
                }}
              >
                <MaterialIcons name="close" size={20} color="#fff" />
                <Text style={styles.buttonText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handlePasswordChange}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <MaterialIcons name="save" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Enregistrer</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <NetworkInfo />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  userSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 15,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  userName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  userEmail: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 5,
  },
  userStatus: {
    color: '#00FFFF',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 5,
  },
  menuItems: {
    padding: 15,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  menuItemText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 15,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    marginTop: 'auto',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 15,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: Math.max(18, screenWidth * 0.05),
    fontWeight: 'bold',
    marginLeft: 10,
    textAlign: 'center',
    color: '#001b48',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  errorText: {
    color: '#dc3545',
    marginLeft: 8,
    fontSize: Math.max(14, screenWidth * 0.04),
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#001b48',
    fontSize: Math.max(14, screenWidth * 0.04),
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
    paddingHorizontal: 15,
    paddingVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputError: {
    borderColor: '#dc3545',
    backgroundColor: '#fff5f5',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: Math.max(14, screenWidth * 0.04),
    color: '#001b48',
    paddingVertical: 12,
  },
  eyeButton: {
    padding: 8,
  },
  strengthContainer: {
    marginTop: 10,
  },
  strengthBar: {
    height: 4,
    backgroundColor: '#e9ecef',
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthText: {
    fontSize: Math.max(12, screenWidth * 0.035),
    fontWeight: '600',
    marginTop: 5,
    textAlign: 'center',
  },
  criteriaContainer: {
    marginTop: 10,
  },
  criterionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  criterionText: {
    fontSize: Math.max(12, screenWidth * 0.035),
    marginLeft: 8,
  },
  validationError: {
    color: '#dc3545',
    fontSize: Math.max(12, screenWidth * 0.035),
    marginTop: 5,
    marginLeft: 5,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 25,
  },
  modalButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: '#6c757d',
  },
  saveButton: {
    backgroundColor: '#4cc6f1',
  },
  closeButton: {
    backgroundColor: '#4cc6f1',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: Math.max(14, screenWidth * 0.04),
    fontWeight: '600',
    marginLeft: 8,
  },
  passwordHint: {
    color: '#666',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
    textAlign: 'center',
  },
  profileSection: {
    alignItems: 'center',
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  infoSection: {
    width: '100%',
  },
  infoLabel: {
    color: '#001b48',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
  },
  infoValue: {
    color: '#666',
    fontSize: 16,
    marginBottom: 5,
  },
});
