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
  ActivityIndicator
} from "react-native";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import axios from "./axiosInstance";
import { useAuth } from "../contexts/AuthContext"; // Importer useAuth
import { useNavigation } from "@react-navigation/native";

// Obtenir les dimensions de l'écran
const { width, height } = Dimensions.get("window");

const LoginScreen = () => {
  const { login } = useAuth(); // Utiliser le hook useAuth
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Ajouter un état de chargement
  const navigation = useNavigation();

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

      // Appeler la fonction login du contexte avec les tokens
      await login(response.data);

      Alert.alert("Succès", "Connexion réussie !");
      // La redirection est maintenant gérée par le AuthContext

    } catch (error) {
      console.log(error);
      
      if (error.isNetworkError) {
        Alert.alert("Erreur de connexion", error.message);
      } else if (error.response && error.response.status === 401) {
        Alert.alert("Erreur", "Identifiants incorrects.");
      } else if (error.response && error.response.status === 500) {
        Alert.alert("Erreur", "Problème avec le serveur. Veuillez réessayer plus tard.");
      } else {
        Alert.alert("Erreur", "Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setIsLoading(false); // Désactiver le chargement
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

          <TouchableOpacity onPress={() => navigation.navigate("forgotpassword")}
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
    padding: 50,
  },
  logo: {
    width: width * 0.45,
    height: width * 0.45,
    resizeMode: "contain",
    marginBottom: 40,
  },
  headerText: {
    fontSize: 22,
    color: '#4cc6f1',
    marginBottom: 40,
    textAlign: "center",
    fontWeight: "bold",
    letterSpacing: 0.5,
    lineHeight: 28,
  },
  inputWrapper: {
    width: "100%",
    marginBottom: 30,
  },
  label: {
    color: '#fff',
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: '#4cc6f1',
    minHeight: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputIcon: {
    marginRight: 16,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontSize: 18,
    color: '#001b48',
    paddingVertical: 18,
    paddingHorizontal: 0,
  },
  eyeButton: {
    padding: 8,
    borderRadius: 8,
  },
  button: {
    width: "100%",
    backgroundColor: '#00CFFF',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: "center",
    marginVertical: 30,
    minHeight: 60,
    shadowColor: '#4cc6f1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonText: {
    color: '#001b48',
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  forgotButton: {
    alignSelf: 'center',
    marginTop: -15,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  forgotText: {
    color: '#fff',
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  reset: {
    color: '#00CFFF',
    textDecorationLine: "underline",
    fontWeight: "600",
  },
});
