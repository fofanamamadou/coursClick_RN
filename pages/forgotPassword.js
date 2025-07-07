import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import axios from "./axiosInstance";
import { useNavigation } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert("Erreur", "Veuillez entrer votre adresse e-mail.");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post("reset-password", { email });
      console.log(response.data);
      Alert.alert(
        "Succès",
        "Un nouveau mot de passe a été envoyé à votre adresse e-mail."
      );

      setTimeout(() => {
        navigation.replace("Login");
      }, 4000);
    } catch (error) {
      console.log(error);
      
      // Gestion spécifique des erreurs de réseau
      if (error.isNetworkError) {
        Alert.alert("Erreur de connexion", error.message);
        return;
      }
      
      if (error.response && error.response.status === 404) {
        Alert.alert("Erreur", "Adresse e-mail non trouvée dans notre base de données.");
      } else if (error.response && error.response.status === 500) {
        Alert.alert("Erreur", "Problème avec le serveur. Veuillez réessayer plus tard.");
      } else {
        Alert.alert(
          "Erreur",
          "Veuillez vérifier l'adresse e-mail et réessayer."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Mot de passe oublié</Text>
          <Text style={styles.subtitle}>
            Veuillez renseigner votre adresse e-mail. Un mot de passe temporaire vous sera envoyé. Consultez votre boîte mail puis connectez-vous avec ce mot de passe.
          </Text>
          <View style={styles.inputGroup}>
            <Text style={styles.icon}>📧</Text>
            <TextInput
              placeholder="Entrez votre adresse e-mail"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Recevoir un nouveau mot de passe</Text>
            )}
          </TouchableOpacity>
          {loading === false && email !== "" && (
            <Text style={styles.infoText}>
              Après validation, vérifiez votre boîte mail (y compris les spams).
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPassword;

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#001b48',
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 40,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#4cc6f1',
      marginBottom: 30,
      textAlign: 'center',
    },
    subtitle: {
      color: '#fff',
      fontSize: 16,
      textAlign: 'center',
      marginBottom: 40,
      lineHeight: 24,
    },
    inputGroup: {
      width: "100%",
      position: "relative",
      marginBottom: 30,
    },
    icon: {
      position: "absolute",
      left: 20,
      top: "50%",
      transform: [{ translateY: -10 }],
      fontSize: 18,
      color: '#001b48',
    },
    input: {
      paddingVertical: 15,
      paddingHorizontal: 50,
      borderWidth: 2,
      borderColor: '#e9ecef',
      borderRadius: 20,
      fontSize: 16,
      backgroundColor: '#ffffff',
      minHeight: 50,
    },
    button: {
      paddingVertical: 18,
      paddingHorizontal: 30,
      borderRadius: 20,
      backgroundColor: '#009DFF',
      width: "100%",
      alignItems: "center",
      marginTop: 30,
      marginBottom: 30,
      minHeight: 50,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    infoText: {
      color: '#4cc6f1',
      fontSize: 14,
      textAlign: 'center',
      marginTop: 30,
      lineHeight: 20,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 40,
      paddingHorizontal: 40,
    },
  });
  
