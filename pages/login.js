import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  SafeAreaView,
  ActivityIndicator,
  Modal
} from "react-native";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import axios from "./axiosInstance";
import { useAuth } from "../contexts/AuthContext"; // Importer useAuth
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useToast } from '../contexts/ToastContext'; // Importer useToast
import { handleError } from '../utils/errorHandler';

// Obtenir les dimensions de l'écran
const { width, height } = Dimensions.get("window");
const isSmallScreen = height < 700;

// Je retire la fonction getUserIdFromToken ici, elle est centralisée dans utils/tokenUtils.js

const LoginScreen = () => {
  const { login } = useAuth(); // Utiliser le hook useAuth
  const { showToast } = useToast(); // Utiliser le hook useToast
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Ajouter un état de chargement
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [isForgotPasswordLoading, setIsForgotPasswordLoading] = useState(false);

  const handleLogin = async () => {
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!credentials.email) return Alert.alert("Erreur", "Veuillez saisir votre email !");
    if (!credentials.password) return Alert.alert("Erreur", "Veuillez saisir votre mot de passe !");
    if (!emailFormat.test(credentials.email)) return Alert.alert("Erreur", "Format d'email invalide.");

    setIsLoading(true); // Activer le chargement

    try {
      const response = await axios.post("token/", {
        email: credentials.email,
        password: credentials.password,
      });
      console.log('LoginScreen: API response:', response.data);

      // Appeler la fonction login du contexte avec les tokens
      await login(response.data);
      navigation.replace('Main');
      Alert.alert("Succès", "Connexion réussie !");
      // La redirection est maintenant gérée ici

    } catch (error) {
      // L'erreur a déjà été traitée par l'intercepteur, on l'affiche simplement.
      showToast(error.message, 'error');
    } finally {
      setIsLoading(false); // Désactiver le chargement
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotPasswordEmail) {
      showToast("Veuillez entrer votre adresse e-mail.", "error");
      return;
    }

    try {
      setIsForgotPasswordLoading(true);
      await axios.post("reset-password", { email: forgotPasswordEmail });
      showToast("Un nouveau mot de passe a été envoyé à votre adresse e-mail.", "success");
      setModalVisible(false);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsForgotPasswordLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <Image source={require("../assets/logo_FLI_On_blue.png")} style={styles.logo} />
          <Text style={styles.headerText}>Connectez-vous à votre compte FLI</Text>

          {/* Champ Email */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons name="email" size={24} color="#4cc6f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="example@gmail.com"
                placeholderTextColor="#aaaaaa"
                value={credentials.email}
                onChangeText={(text) => setCredentials({ ...credentials, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading} // Désactiver pendant le chargement
              />
            </View>
          </View>

          {/* Champ Mot de passe avec icône œil */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={24} color="#4cc6f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                placeholderTextColor="#aaaaaa"
                secureTextEntry={!showPassword}
                value={credentials.password}
                onChangeText={(text) => setCredentials({ ...credentials, password: text })}
                editable={!isLoading} // Désactiver pendant le chargement
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                disabled={isLoading} // Désactiver pendant le chargement
              >
                <Feather name={showPassword ? "eye" : "eye-off"} size={20} color="#4cc6f1" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={[styles.button, isLoading && styles.buttonDisabled]} onPress={handleLogin} activeOpacity={0.8} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#001b48" />
            ) : (
              <Text style={styles.buttonText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setModalVisible(true)}
            style={styles.forgotButton}
            activeOpacity={0.7}
            disabled={isLoading}
          >
            <Text style={styles.forgotText}>
              Mot de passe oublié ? <Text style={styles.reset}>Réinitialiser</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => {
          setModalVisible(!isModalVisible);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalText}>Mot de passe oublié</Text>
            <Text style={styles.modalSubtitle}>
              Renseignez votre adresse e-mail. Un mot de passe temporaire vous sera envoyé. Consultez votre boîte mail (y compris les spams).
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.icon}>📧</Text>
              <TextInput
                placeholder="Adresse e-mail"
                value={forgotPasswordEmail}
                onChangeText={setForgotPasswordEmail}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#aaa"
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleForgotPassword} disabled={isForgotPasswordLoading}>
              {isForgotPasswordLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Recevoir un mot de passe</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.buttonClose]}
              onPress={() => setModalVisible(!isModalVisible)}
            >
              <Text style={styles.textStyle}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

export default LoginScreen;

// STYLE RESPONSIVE AMÉLIORÉ
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },

  logo: {
    width: width * (isSmallScreen ? 0.45 : 0.6),
    height: width * (isSmallScreen ? 0.45 : 0.6),
    resizeMode: "contain",
    marginBottom: isSmallScreen ? 24 : 32,
  },
  
  headerText: {
    fontSize: 20,
    color: '#4cc6f1',
    marginBottom: 32,
    textAlign: "center",
    fontWeight: "600",
  },
  inputWrapper: {
    width: "100%",
    marginBottom: 20,
  },
  label: {
    color: '#fff',
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: '#4cc6f1',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontSize: 16,
    color: '#001b48',
    paddingVertical: 12,
  },
  eyeButton: {
    padding: 6,
  },
  button: {
    width: "100%",
    backgroundColor: '#00CFFF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
    minHeight: 48,
    elevation: 6,
  },
  buttonText: {
    color: '#001b48',
    fontSize: 18,
    fontWeight: "600",
  },
  forgotButton: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 10,
  },
  forgotText: {
    color: '#fff',
    fontSize: 14,
    textAlign: "center",
  },
  reset: {
    color: '#00CFFF',
    textDecorationLine: "underline",
    fontWeight: "500",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  buttonClose: {
    backgroundColor: "#2196F3",
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center"
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center"
  },
  modalSubtitle: {
    color: '#000',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  inputGroup: {
    position: "relative",
    marginBottom: 20,
  },
  icon: {
    position: "absolute",
    left: 15,
    top: "50%",
    transform: [{ translateY: -10 }],
    fontSize: 16,
    color: '#001b48',
  },
});

