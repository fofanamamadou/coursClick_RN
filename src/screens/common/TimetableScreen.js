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
  Dimensions,
  SafeAreaView
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { handleError } from '../../utils/errorHandler';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import studentService from '../../services/studentService';
import professeurService from '../../services/professeurService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function ConsulteEmploisTemps({ navigation: navigationProp }) {
  const navigation = navigationProp || useNavigation();
  const { showToast } = useToast();
  const { user, isStudent } = useAuth();
  const [loading, setLoading] = useState(true);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const [selectedDay, setSelectedDay] = useState(0);
  const [scheduleData, setScheduleData] = useState([]);
  const [scheduleCache, setScheduleCache] = useState({});
  const [lastUpdate, setLastUpdate] = useState(null);

  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes en millisecondes
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

  const formatTime = (timeString) => {
    return timeString.split(':').slice(0, 2).join(':');
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: true
    }).start();
  }, []);

  useEffect(() => {
    if (user) {
      loadScheduleForDay(days[selectedDay]);
    }
  }, [selectedDay, user]);

  const isCacheValid = () => {
    if (!lastUpdate) return false;
    return Date.now() - lastUpdate < CACHE_DURATION;
  };

  const loadScheduleForDay = async (day) => {
    try {
      if (scheduleCache[day] && isCacheValid()) {
        setScheduleData(scheduleCache[day]);
        setLoading(false);
        return;
      }
      await fetchSchedule(day);
    } catch (error) {
      const { message } = handleError(error, 'consulte.loadScheduleForDay');
      showToast(message, 'error');
    }
  };

  const fetchSchedule = async (day) => {
    try {
      setLoading(true);

      let response;
      if (isStudent) {
        response = await studentService.getHoraires(day);
      } else {
        response = await professeurService.getHoraires(day);
      }

      if (!response.success) {
        throw new Error(response.error);
      }

      const formattedData = response.data.map(horaire => ({
        time: `${formatTime(horaire.time_start_course)} - ${formatTime(horaire.time_end_course)}`,
        course: horaire.module_details?.name || 'Module non spécifié',
        room: horaire.salle || 'Salle non spécifiée',
        type: horaire.type_cours || 'Cours',
      }));

      setScheduleCache(prevCache => ({
        ...prevCache,
        [day]: formattedData,
      }));
      setLastUpdate(Date.now());
      setScheduleData(formattedData);
    } catch (error) {
      const { message, type } = handleError(error, 'consulte.fetchSchedule');
      showToast(message, 'error');

      if (type === 'AUTHENTICATION') {
        navigation.navigate('Login');
      }

      setScheduleData([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshSchedule = async () => {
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