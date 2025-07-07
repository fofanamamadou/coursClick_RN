import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  ScrollView,
  Dimensions,
  Alert,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from './axiosInstance';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getUserIdFromToken } from '../utils/tokenUtils';
import { useNavigation } from '@react-navigation/native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Fonctions de calcul responsive
const getResponsiveSize = (size) => Math.max(size, screenWidth * 0.04);
const getResponsiveHeight = (size) => Math.max(size, screenHeight * 0.06);
const getResponsivePadding = (size) => Math.max(size, screenWidth * 0.05);
const getResponsiveMargin = (size) => Math.max(size, screenHeight * 0.02);

export default function ConsulteEmploisTemps({ navigation: navigationProp }) {
  const navigation = navigationProp || useNavigation();
  const [loading, setLoading] = useState(true);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const [selectedDay, setSelectedDay] = useState(0);
  const [scheduleData, setScheduleData] = useState([]);
  const [userData, setUserData] = useState(null);
  const [isStudent, setIsStudent] = useState(false);
  const [scheduleCache, setScheduleCache] = useState({});
  const [lastUpdate, setLastUpdate] = useState(null);

  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes en millisecondes
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

  const formatTime = (timeString) => {
    // Si le timeString est au format HH:MM:SS, on ne garde que HH:MM
    return timeString.split(':').slice(0, 2).join(':');
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: true
    }).start();

    getUserData();
  }, []);

  useEffect(() => {
    if (userData) {
      loadScheduleForDay(days[selectedDay]);
    }
  }, [selectedDay, userData]);

  const getUserData = async () => {
    try {
      const userId = await getUserIdFromToken();
      const response = await axios.get(`users/${userId}`);
      const userData = response.data;
      
      setUserData(userData);
      setIsStudent(
        userData.classe_details !== null && 
        userData.filiere_details !== null
      );
    } catch (error) {
      console.error('Erreur lors de la récupération des données utilisateur:', error);
      
      // Gestion spécifique des erreurs de réseau
      if (error.isNetworkError) {
        Alert.alert(
          'Erreur de connexion',
          'Vérifiez votre connexion internet et réessayez.',
          [{ text: 'OK' }]
        );
      } else if (error.response && error.response.status === 401) {
        Alert.alert(
          'Erreur',
          'Session expirée. Veuillez vous reconnecter.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login')
            }
          ]
        );
      } else {
        Alert.alert(
          'Erreur',
          'Impossible de charger les données utilisateur. Veuillez vous reconnecter.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login')
            }
          ]
        );
      }
    }
  };

  const isCacheValid = () => {
    if (!lastUpdate) return false;
    return Date.now() - lastUpdate < CACHE_DURATION;
  };

  const loadScheduleForDay = async (day) => {
    try {
      // Vérifier si les données sont dans le cache et si le cache est encore valide
      if (scheduleCache[day] && isCacheValid()) {
        setScheduleData(scheduleCache[day]);
        setLoading(false);
        return;
      }

      // Si pas dans le cache ou cache expiré, charger depuis l'API
      await fetchSchedule(day);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'emploi du temps:', error);
      Alert.alert('Erreur', 'Impossible de charger l\'emploi du temps');
    }
  };

  const fetchSchedule = async (day) => {
    try {
      setLoading(true);
      const endpoint = isStudent ? 'horaires/etudiant/' : 'horaires/professeur/';
      const response = await axios.get(`${endpoint}?jour=${day}`);
      
      if (response.data.error) {
        throw new Error(response.data.error);
      }
      
      // Transformer les données reçues dans le format attendu par le composant
      const formattedData = response.data.map(horaire => ({
        time: `${formatTime(horaire.time_start_course)} - ${formatTime(horaire.time_end_course)}`,
        course: horaire.module_details?.name || 'Module non spécifié',
        room: horaire.salle || 'Salle non spécifiée',
        type: horaire.type_cours || 'Cours'
      }));

      // Mettre à jour le cache
      setScheduleCache(prevCache => ({
        ...prevCache,
        [day]: formattedData
      }));
      setLastUpdate(Date.now());
      setScheduleData(formattedData);
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'emploi du temps:', error);
      
      // Gestion spécifique des erreurs de réseau
      if (error.isNetworkError) {
        Alert.alert('Erreur de connexion', 'Vérifiez votre connexion internet et réessayez.');
      } else if (error.response && error.response.status === 401) {
        Alert.alert('Erreur', 'Session expirée. Veuillez vous reconnecter.');
      } else if (error.response && error.response.status === 500) {
        Alert.alert('Erreur', 'Problème avec le serveur. Veuillez réessayer plus tard.');
      } else {
        const errorMessage = error.response?.data?.error || 'Impossible de charger l\'emploi du temps';
        Alert.alert('Erreur', errorMessage);
      }
      setScheduleData([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshSchedule = async () => {
    // Forcer le rechargement des données en ignorant le cache
    setScheduleCache({});
    setLastUpdate(null);
    await fetchSchedule(days[selectedDay]);
  };

  const renderDayButton = (day, index) => (
    <TouchableOpacity
      key={index}
      onPress={() => setSelectedDay(index)}
      style={[
        styles.dayButton,
        selectedDay === index && styles.selectedDayButton
      ]}
    >
      <Text style={[
        styles.dayText,
        selectedDay === index && styles.selectedDayText
      ]}>
        {day}
      </Text>
      {scheduleCache[day] && (
        <View style={styles.cacheIndicator} />
      )}
    </TouchableOpacity>
  );

  const renderScheduleItem = ({ item, index }) => (
    <Animated.View style={[styles.scheduleItem, { opacity: fadeAnim }]}>
      <View style={styles.timeContainer}>
        <MaterialIcons name="access-time" size={16} color="#4cc6f1" />
        <Text style={styles.timeText}>{item.time}</Text>
      </View>
      
      <View style={styles.courseContainer}>
        <Text style={styles.courseTitle}>{item.course}</Text>
        <View style={styles.courseDetails}>
          <View style={styles.detailItem}>
            <MaterialIcons name="room" size={12} color="#cccccc" />
            <Text style={styles.detailText}>{item.room}</Text>
          </View>
          <View style={styles.detailItem}>
            <MaterialIcons name="school" size={12} color="#cccccc" />
            <Text style={styles.detailText}>{item.type}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  const EmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <MaterialIcons name="event-busy" size={80} color="#4cc6f1" />
      <Text style={styles.emptyStateText}>Aucun cours aujourd'hui</Text>
      <Text style={styles.emptyStateSubText}>Profitez de votre temps libre !</Text>
    </View>
  );

  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4cc6f1" />
      <Text style={styles.loadingText}>Chargement de l'emploi du temps...</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
          </TouchableOpacity>
          <MaterialIcons name="calendar-today" size={28} color="#4cc6f1" style={{ marginLeft: 8 }} />
          <Text style={styles.headerTitle}>Emploi du Temps</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={refreshSchedule}>
            <MaterialIcons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.daySelector}>
          {days.map(renderDayButton)}
        </View>
        {loading ? (
          <LoadingState />
        ) : scheduleData.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={scheduleData}
            renderItem={renderScheduleItem}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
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
    backgroundColor: '#001b48',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4cc6f1',
    textAlign: 'center',
  },
  refreshButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  daySelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#002b6b',
  },
  dayButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    position: 'relative',
  },
  selectedDayButton: {
    backgroundColor: '#4cc6f1',
    shadowColor: '#4cc6f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cacheIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00FFFF',
  },
  listContainer: {
    padding: 16,
  },
  scheduleItem: {
    backgroundColor: '#3333cc',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 120,
    marginRight: 20,
  },
  timeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 8,
  },
  courseContainer: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  courseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#cccccc',
    marginLeft: 4,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubText: {
    fontSize: 14,
    color: '#cccccc',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#cccccc',
    marginTop: 16,
  },
});
