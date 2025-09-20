import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useToast } from '../../contexts/ToastContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function InfosUtiles() {
  const navigation = useNavigation();
  const { showToast } = useToast();
  const sections = [
    {
      title: "Signalement d'absence ou retard",
      icon: "report-problem",
      content: [
        "• Les absences doivent être signalées au moins 24h à l'avance",
        "• Un justificatif est obligatoire pour toute absence",
        "• Les retards doivent être signalés dès que possible",
        "• Format des dates : JJ/MM/AAAA",
        "• Format des heures : HH:MM",
      ]
    },
    {
      title: "Reconnaissance Faciale (Scan du Visage)",
      icon: "face",
      content: [
        "• Cette fonctionnalité est réservée uniquement aux étudiants pour la validation de présence.",
        "• Accédez à cette fonctionnalité via l'icône visage en haut à droite de l'accueil.",
        "• Prenez une photo nette de votre visage pour une reconnaissance optimale.",
        "• Les données sont envoyées de façon sécurisée au serveur pour vérification.",
        "• En cas de problème, contactez le support technique."
      ]
    },
    {
      title: "Emploi du temps",
      icon: "calendar-today",
      content: [
        "• Consultez régulièrement votre emploi du temps",
        "• Les modifications peuvent survenir jusqu'à 24h avant le cours",
        "• Les cours en ligne sont indiqués spécifiquement",
        "• Vérifiez la salle attribuée à chaque cours"
      ]
    },
    {
      title: "Présence aux cours",
      icon: "how-to-reg",
      content: [
        "• La présence est obligatoire à tous les cours",
        "• La validation de présence se fait au début de chaque cours",
        "• Trois retards non justifiés équivalent à une absence",
        "• Un taux de présence minimum de 80% est requis"
      ]
    },
    {
      title: "Contact Support",
      icon: "contact-support",
      content: [
        "• Support technique : support@ispatec.com",
        "• Administration : admin@ispatec.com",
        "• Urgences : +33 1 XX XX XX XX",
        "• Horaires du support : 8h30 - 17h30"
      ]
    },
    {
      title: "Règles importantes",
      icon: "rule",
      content: [
        "• Gardez vos informations de connexion confidentielles",
        "• Mettez à jour régulièrement l'application",
        "• Signalez tout problème technique immédiatement",
        "• Respectez les délais de signalement"
      ]
    }
  ];

  const handleEmailPress = (email) => {
    Linking.openURL(`mailto:${email}`).catch(() => {
      showToast("Impossible d'ouvrir l'application mail", "error");
    });
  };

  const renderSection = ({ title, icon, content }) => (
    <View style={styles.section} key={title}>
      <View style={styles.sectionHeader}>
        <MaterialIcons name={icon} size={28} color="#4cc6f1" />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionContent}>
        {content.map((item, index) => (
          <Text key={index} style={styles.contentItem}>
            {item.includes('@') ? (
              <TouchableOpacity onPress={() => handleEmailPress(item.split(': ')[1])}>
                <Text style={[styles.contentItem, styles.linkText]}>{item}</Text>
              </TouchableOpacity>
            ) : (
              item
            )}
          </Text>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
          </TouchableOpacity>
          <MaterialIcons name="info" size={32} color="#4cc6f1" style={{ marginLeft: 8 }} />
          <Text style={styles.headerTitle}>Informations Utiles</Text>
        </View>
        <View style={styles.content}>
          {sections.map(renderSection)}
        </View>
        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>Version de l'application : 1.0.0</Text>
        </View>
      </ScrollView>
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
    backgroundColor: '#001b48',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 16,
  },
  content: {
    padding: 20,
  },
  section: {
    backgroundColor: '#002b6b',
    borderRadius: 12,
    marginBottom: 16,
    padding: 20,
    borderLeftWidth: 2,
    borderLeftColor: '#00FFFF',
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 16,
  },
  sectionContent: {
    marginLeft: 8,
  },
  contentItem: {
    color: '#fff',
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  linkText: {
    color: '#00FFFF',
    textDecorationLine: 'underline',
  },
  versionInfo: {
    padding: 20,
    alignItems: 'center',
  },
  versionText: {
    color: '#4cc6f1',
    fontSize: 14,
  },
});
