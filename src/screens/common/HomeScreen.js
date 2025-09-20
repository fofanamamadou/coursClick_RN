import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, ScrollView, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useAuth } from '../../contexts/AuthContext'; // Importer useAuth
import { useToast } from '../../contexts/ToastContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function Accueil() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { isProfessor, isStudent } = useAuth(); // Récupérer le rôle de l'utilisateur
  const { showToast } = useToast();

  const handleButtonPress = (screenName, buttonName) => {
    try {
      navigation.navigate(screenName);
    } catch (error) {
      showToast(`Impossible d'ouvrir ${buttonName}`, 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo et titre */}
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/logo_coursclick_on_blue.png')} 
            style={styles.logo}
            resizeMode="contain"
            onError={() => console.log('Erreur de chargement du logo')}
          />
          <Text style={styles.slogan}>Votre avenir, en un clic</Text>
        </View>

        {/* Boutons carrés */}
        <View style={styles.buttonGrid}>
          {/* Boutons spécifiques aux professeurs */}
          {isProfessor && (
            <>
              <TouchableOpacity 
                style={styles.gridButton} 
                onPress={() => handleButtonPress('Présence', 'la liste de présence')}
                activeOpacity={0.7}
              >
                <MaterialIcons name="list" size={32} color="#fff" />
                <Text style={styles.buttonText}>Consultez la liste de présence</Text>
              </TouchableOpacity>

              {/* <TouchableOpacity 
                style={styles.gridButton}
                activeOpacity={0.7}
                onPress={() => showToast('Fonctionnalité en cours de développement', 'info')}
              >
                <MaterialIcons name="file-upload" size={32} color="#fff" />
                <Text style={styles.buttonText}>Exportez la liste de présence</Text>
              </TouchableOpacity> */}

              <TouchableOpacity 
                style={styles.gridButton} 
                onPress={() => handleButtonPress('Planning', 'la validation de cours')}
                activeOpacity={0.7}
              >
                <MaterialIcons name="check-circle" size={32} color="#fff" />
                <Text style={styles.buttonText}>Valider un cours</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Boutons spécifiques aux étudiants */}          {isStudent && (            <>
              <TouchableOpacity 
                style={styles.gridButton} 
                onPress={() => handleButtonPress('ValidatePresence', 'la validation de présence')}
                activeOpacity={0.7}
              >
                <MaterialIcons name="check-circle-outline" size={32} color="#fff" />
                <Text style={styles.buttonText}>Valider ma présence</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.gridButton} 
                onPress={() => handleButtonPress('Événement', 'le signalement d\'événement')}
                activeOpacity={0.7}
              >
                <MaterialIcons name="report-problem" size={32} color="#fff" />
                <Text style={styles.buttonText}>Signalez un événement</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Boutons communs */}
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
            onPress={() => handleButtonPress('infosUtiles', 'les infos utiles')}
            activeOpacity={0.7}
          >
            <MaterialIcons name="info" size={32} color="#fff" />
            <Text style={styles.buttonText}>Infos Utiles</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bouton de menu flottant */}
      <TouchableOpacity 
        style={[styles.menuButton, { top: insets.top + 10, left: 20 }]} 
        onPress={() => navigation.openDrawer()}
        activeOpacity={0.7}
      >
        <MaterialIcons name="menu" size={24} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingTop: 80, 
    paddingBottom: 20,
  },
  menuButton: {
    position: 'absolute',
    zIndex: 10, 
    padding: 10,
    borderRadius: 22, 
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    width: 44,
    height: 44,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
    width: '100%',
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
    textAlign: 'center',
    flexWrap: 'wrap',
    width: '100%',
    paddingHorizontal: 16,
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
});