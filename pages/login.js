import React, { useState } from "react";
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
  SafeAreaView
} from "react-native";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import axios from "./axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

// Obtenir les dimensions de l'écran
const { width, height } = Dimensions.get("window");

const LoginScreen = () => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigation();

  const handleLogin = async () => {
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!credentials.email) return Alert.alert("Erreur", "Veuillez saisir votre email !");
    if (!credentials.password) return Alert.alert("Erreur", "Veuillez saisir votre mot de passe !");
    if (!emailFormat.test(credentials.email)) return Alert.alert("Erreur", "Format d'email invalide.");

    try {
      const response = await axios.post("token/", {
        email: credentials.email,
        password: credentials.password,
      });

      await AsyncStorage.setItem("access_token", response.data.access);
      await AsyncStorage.setItem("refresh_token", response.data.refresh);

      Alert.alert("Succès", "Connexion réussie !");
      navigation.replace("Main");
    } catch (error) {
      console.log(error);
      
      // Gestion spécifique des erreurs de réseau
      if (error.isNetworkError) {
        Alert.alert("Erreur de connexion", error.message);
        return;
      }
      
      if (error.response && error.response.status === 401) {
        Alert.alert("Erreur", "Identifiants incorrects.");
      } else if (error.response && error.response.status === 500) {
        Alert.alert("Erreur", "Problème avec le serveur. Veuillez réessayer plus tard.");
      } else {
        Alert.alert("Erreur", "Une erreur est survenue. Veuillez réessayer.");
      }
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
          <Text style={styles.headerText}>Connectez vous à votre compte FLI</Text>

          {/* Champ Email */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <MaterialIcons name="email" size={20} color="#4cc6f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="example@gmail.com"
                placeholderTextColor="#aaaaaa"
                value={credentials.email}
                onChangeText={(text) => setCredentials({ ...credentials, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Champ Mot de passe avec icône œil */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={20} color="#4cc6f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                placeholderTextColor="#aaaaaa"
                secureTextEntry={!showPassword}
                value={credentials.password}
                onChangeText={(text) => setCredentials({ ...credentials, password: text })}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Feather name={showPassword ? "eye" : "eye-off"} size={16} color="#4cc6f1" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Se connecter</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("forgotpassword")}
            style={styles.forgotButton}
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

// STYLE RESPONSIVE
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  logo: {
    width: width * 0.4,
    height: width * 0.4,
    resizeMode: "contain",
    marginBottom: 30,
  },
  headerText: {
    fontSize: 20,
    color: '#4cc6f1',
    marginBottom: 30,
    textAlign: "center",
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  inputWrapper: {
    width: "100%",
    marginBottom: 25,
  },
  label: {
    color: '#fff',
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: '#4cc6f1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontSize: 16,
    color: '#001b48',
    paddingVertical: 15,
    paddingHorizontal: 0,
  },
  eyeButton: {
    padding: 5,
  },
  button: {
    width: "100%",
    backgroundColor: '#00CFFF',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: "center",
    marginVertical: 25,
    shadowColor: '#4cc6f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#001b48',
    fontSize: 20,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  forgotButton: {
    alignSelf: 'center',
    marginTop: -10,
  },
  forgotText: {
    color: '#fff',
    fontSize: 14,
    textAlign: "center",
  },
  reset: {
    color: '#00CFFF',
    textDecorationLine: "underline",
  },
});
