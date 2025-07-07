import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AuthLoadingScreen({ navigation }) {
  useEffect(() => {
    checkInitialLaunch();
  }, []);

  const checkInitialLaunch = async () => {
    try {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      const token = await AsyncStorage.getItem('access_token');

      if (token) {
        // Si l'utilisateur est connecté, aller directement à Main
        navigation.replace('Main');
      } else if (!hasLaunched) {
        // Premier lancement de l'app
        await AsyncStorage.setItem('hasLaunched', 'true');
        navigation.replace('Welcome');
      } else {
        // L'app a déjà été lancée mais l'utilisateur n'est pas connecté
        navigation.replace('Login');
      }
    } catch (error) {
      console.error('Erreur lors de la vérification:', error);
      navigation.replace('Login');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4cc6f1" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
