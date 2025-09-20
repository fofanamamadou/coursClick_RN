import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
  Animated, Easing,
  Dimensions, SafeAreaView,
  RefreshControl
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import professeurService from '../../services/professeurService';
import { useToast } from '../../contexts/ToastContext';

const { width: screenWidth } = Dimensions.get('window');

export default function ConsulterPresence({ navigation: navigationProp }) {
  const navigation = navigationProp || useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const [date] = useState(new Date());
  const { showToast } = useToast();

  const fetchPresences = useCallback(async () => {
    try {
      const response = await professeurService.getPresencesToday();
      if (response.success) {
        setPresences(response.data);
      } else {
        showToast(response.error, 'error');
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPresences();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.ease,
      useNativeDriver: true
    }).start();
  }, [fetchPresences, fadeAnim]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPresences();
  }, [fetchPresences]);

  const renderItem = ({ item }) => {
    const studentName = `${item.first_name} ${item.last_name}`;
    const status = item.status;

    const statusColors = {
      'Présent': { bg: '#d4edda', color: '#2e7d32' },
      'Absent': { bg: '#f8d7da', color: '#c62828' },
      'Retard': { bg: '#fff3cd', color: '#f9a825' },
    };

    const { bg, color } = statusColors[status] || { bg: '#e0e0e0', color: '#424242' };

    return (
      <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
        <View style={styles.infoContainer}>
          <Text style={styles.name}>{studentName}</Text>
          <Text style={styles.meta}>{item.classe} - {item.filiere}</Text>
        </View>
        <View style={[styles.statusBox, { backgroundColor: bg }]}>
          <Text style={[styles.statusText, { color }]}>{status}</Text>
        </View>
      </Animated.View>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <MaterialCommunityIcons name="calendar-clock" size={80} color="#00BCD4" />
      <Text style={styles.emptyStateText}>Aucun cours en session</Text>
      <Text style={styles.emptyStateSubText}>Il n'y a pas de liste de présence à afficher pour le moment.</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00BCD4" />
        <Text style={styles.loadingText}>Chargement des données...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#00BCD4" />
          </TouchableOpacity>
          <Text style={styles.title}>Liste de Présence</Text>
        </View>
        <View style={styles.dateContainer}>
            <Text style={styles.dateDay}>
              {date.toLocaleDateString('fr-FR', { weekday: 'long' })}
            </Text>
            <Text style={styles.date}>
              {date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
        </View>

        <FlatList
          data={presences}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={presences.length === 0 ? styles.emptyListContainer : styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={!loading && <EmptyState />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00BCD4']} tintColor="#00BCD4" />
          }          
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a192f',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a192f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ccc',
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: '#00BCD4',
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 12,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateDay: {
    color: '#00BCD4',
    fontSize: 16,
    fontWeight: '600',
  },
  date: {
    color: '#ccc',
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#112240',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: '#90caf9',
  },
  statusBox: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    color: '#ccc',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  refreshIcon: {
    marginLeft: 'auto',
    padding: 5,
  },
});