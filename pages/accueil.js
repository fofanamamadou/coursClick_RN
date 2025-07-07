import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Alert, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function Accueil() {
  const navigation = useNavigation();

  const handleButtonPress = (screenName, buttonName) => {
    try {
      navigation.navigate(screenName);
    } catch (error) {
      Alert.alert('Erreur', `Impossible d'ouvrir ${buttonName}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header avec menu */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => navigation.openDrawer()}
            activeOpacity={0.7}
          >
            <MaterialIcons name="menu" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Logo et titre */}
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/logo_FLI_On_blue.png')} 
            style={styles.logo}
            resizeMode="contain"
            onError={() => console.log('Erreur de chargement du logo')}
          />
          <Text style={styles.slogan}>Your Face, Your Badge</Text>
        </View>

        {/* Alerte phishing
        <View style={styles.alertBox}>
          <Text style={styles.alertTitle}>⚠️ ALERTE PHISHING</Text>
          <Text style={styles.alertText}>Ne communiquez jamais vos identifiants (email, mot de passe) !</Text>
        </View> */}

        {/* Boutons carrés */}
        <View style={styles.buttonGrid}>
          <TouchableOpacity 
            style={styles.gridButton} 
            onPress={() => handleButtonPress('Présence', 'la liste de présence')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="list" size={32} color="#fff" />
            <Text style={styles.buttonText}>Consultez la liste de présence</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridButton}
            activeOpacity={0.7}
            onPress={() => Alert.alert('Info', 'Fonctionnalité en cours de développement')}
          >
            <MaterialIcons name="file-upload" size={32} color="#fff" />
            <Text style={styles.buttonText}>Exportez la liste de présence</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridButton} 
            onPress={() => handleButtonPress('emplois', 'l\'emploi du temps')}
            activeOpacity={0.7}
          >
            <FontAwesome5 name="calendar-alt" size={32} color="#fff" />
            <Text style={styles.buttonText}>Consultez l'emploi du temps</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridButton} 
            onPress={() => handleButtonPress('Événement', 'le signalement d\'événement')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="report-problem" size={32} color="#fff" />
            <Text style={styles.buttonText}>Signalez un événement</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridButton} 
            onPress={() => handleButtonPress('Planning', 'la validation de cours')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="check-circle" size={32} color="#fff" />
            <Text style={styles.buttonText}>Valider un cours</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridButton} 
            onPress={() => handleButtonPress('infosUtiles', 'les infos utiles')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="info" size={32} color="#fff" />
            <Text style={styles.buttonText}>Infos Utiles</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  header: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  menuButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  logoContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  logo: {
    height: screenHeight * 0.08,
    width: screenWidth * 0.5,
    maxHeight: 80,
    maxWidth: 250,
  },
  slogan: {
    color: '#fff',
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 10,
  },
  alertBox: {
    backgroundColor: '#00bfff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 15,
    width: '90%',
  },
  alertTitle: {
    fontWeight: 'bold',
    color: '#fff',
    fontSize: 16,
  },
  alertText: {
    color: '#fff',
    marginTop: 5,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  gridButton: {
    backgroundColor: '#3333cc',
    borderRadius: 12,
    margin: 8,
    padding: 20,
    width: screenWidth * 0.4,
    height: screenHeight * 0.15,
    minWidth: 120,
    minHeight: 100,
    maxWidth: 160,
    maxHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 10,
    lineHeight: 20,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingBottom: 20,
  },
});
