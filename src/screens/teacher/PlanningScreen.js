import React, { useEffect, useState } from "react";
import { Animated, Easing } from 'react-native';//Pour le chargement au debut
import professeurService from "../../services/professeurService";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import RetryButton from '../../components/RetryButton';
import { Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Modal } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useToast } from '../../contexts/ToastContext';
import { handleError } from '../../utils/errorHandler';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView
} from "react-native";

const { width, height } = Dimensions.get("window"); //Recuperer les dimensions

export default function Planning() {
  const { showToast } = useToast();
  const [timeLeft, setTimeLeft] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [presenceCode, setPresenceCode] = useState(null);
  const [codeExpiration, setCodeExpiration] = useState(null);
  const [plannings, setPlannings] = useState([]);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchData = async () => {
      await getPlannings();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    };
  
    fetchData();
  }, []);

  useEffect(() => {
    if (!codeExpiration) return;
  
    const interval = setInterval(() => {
      const now = new Date();
      const secondsLeft = Math.max(
        0,
        Math.floor((new Date(codeExpiration) - now) / 1000)
      );
      setTimeLeft(secondsLeft);
  
      if (secondsLeft <= 0) {
        clearInterval(interval);
        setModalVisible(false);
      }
    }, 1000);
  
    return () => clearInterval(interval);
  }, [codeExpiration]);
  
  const getPlannings = async () => {
    try {
      setError(null);
      const response = await professeurService.getPlanningsToday();
  
      if (response.success) {
        setPlannings(response.data);
      } else {
        setError(response.error);
      }
    } catch (error) {
      const handledError = handleError(error);
      setError(handledError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const lancerAppel = async (planningId) => {
    try {
      const { latitude, longitude } = await getCurrentLocation();
  
      const response = await professeurService.createSessionPresence(planningId, latitude, longitude);
  
      if (response.success) {
        setPresenceCode(response.data.code);
        setCodeExpiration(new Date(response.data.end_time));
        setModalVisible(true);
      } else {
        showToast(response.error, "error");
      }
    } catch (error) {
      const handledError = handleError(error);
      showToast(handledError.message, "error");
    }    
  };

  const getCurrentLocation = async () => {
    return new Promise(async (resolve, reject) => {
      try {
        if (Platform.OS === 'android') {
          const hasPermission = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
  
          if (!hasPermission) {
            const status = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
              {
                title: "Permission de localisation requise",
                message:
                  "Cette application a besoin d'accéder à votre position pour générer le code de présence.",
                buttonNeutral: "Demander plus tard",
                buttonNegative: "Annuler",
                buttonPositive: "OK",
              }
            );
  
            if (status === PermissionsAndroid.RESULTS.DENIED) {
              showToast("Autorisez la localisation pour lancer l'appel.", "error");
              return reject("Permission refusée");
            }
  
            if (status === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
              showToast("La localisation a été définitivement bloquée. Veuillez l'activer dans les paramètres de l'application.", "error");
              Linking.openSettings();
              return reject("Permission bloquée");
            }
          }
        }
  
        Geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => {
            console.error("Erreur de géolocalisation :", error.message);
            reject(error.message);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      } catch (e) {
        reject(e.message);
      }
    });
  };
  
  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    getPlannings();
  }, []);

  const validerCours = async (id) => {
    try {
      setLoading(true);
      const response = await professeurService.validerCours(id);
  
      if (response.success) {
        await getPlannings();
        showToast(response.message, "success");
      } else {
        showToast(response.error, "error");
      }
    } catch (error) {
      const handledError = handleError(error);
      showToast(handledError.message, "error");
    } finally {
      setLoading(false);
    }
  };
  
  const renderItem = ({ item }) => (
    <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <MaterialIcons name="library-books" size={24} color="#fff" />
          <Text style={styles.label}> Module:</Text>
        </View>
        <Text style={styles.value}>{item.module_details?.name}</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <MaterialIcons name="date-range" size={24} color="#fff" />
          <Text style={styles.label}> Date:</Text>
        </View>
        <Text style={styles.value}>{item.date}</Text>
      </View>
      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <MaterialIcons name="access-time" size={24} color="#fff" />
          <Text style={styles.label}> Horaire:</Text>
        </View>
        <Text style={styles.value}>
          {item.time_start_course} - {item.time_end_course}
        </Text>
      </View>
      <View style={styles.row}>
        <View style={styles.labelContainer}>
          <FontAwesome5 name="building" size={20} color="#fff" />
          <Text style={styles.label}> Salle:</Text>
        </View>
        <Text style={styles.value}>{item.salle}</Text>
      </View>
      <View style={styles.statusWrapper}>
        <Text
          style={[
            styles.status,
            item.his_state ? styles.validated : styles.pending,
          ]}
        >
          {item.his_state ? (
            <><MaterialIcons name="check-circle" size={24} color="#28a745" /> Validé</>
          ) : (
            <><MaterialIcons name="error" size={24} color="#dc3545" /> Non Validé</>
          )}
        </Text>
      </View>
  
      {!item.his_state && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => validerCours(item.id)}
        >
          <MaterialIcons name="check" size={24} color="#fff" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Valider le cours</Text>
        </TouchableOpacity>
        
      )}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#f39c12' }]}
        onPress={() => lancerAppel(item.id)}
      >
        <Ionicons name="qr-code-outline" size={24} color="#fff" style={styles.buttonIcon} />
        <Text style={styles.buttonText}>Lancer l'appel</Text>
      </TouchableOpacity>

    </Animated.View>
  );
  
  const EmptyState = () => (
    <ScrollView 
      contentContainerStyle={styles.emptyStateContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4cc6f1']} tintColor="#4cc6f1" />
      }
    >
      <MaterialCommunityIcons name="calendar-blank" size={80} color="#4cc6f1" />
      <Text style={styles.emptyStateText}>Aucun cours planifié</Text>
      <Text style={styles.emptyStateSubText}>Revenez plus tard pour voir vos prochains cours</Text>
    </ScrollView>
  );

  const ErrorState = () => (
    <View style={styles.emptyStateContainer}>
      <MaterialIcons name="error-outline" size={80} color="#dc3545" />
      <Text style={styles.errorStateText}>{error}</Text>
      <RetryButton onRetry={onRefresh} message="Réessayer" />
    </View>
  );

  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4cc6f1" />
      <Text style={styles.loadingText}>Chargement des cours...</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
          </TouchableOpacity>
          <Text style={styles.title}>Planning</Text>
        </View>
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState />
        ) : plannings.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={plannings}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#4cc6f1']}
                tintColor="#4cc6f1"
              />
            }
          />
        )}
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Code de présence</Text>

            <QRCode value={presenceCode || ''} size={180} />

            <Text style={styles.modalCode}>{presenceCode}</Text>

            <Text style={styles.modalInfo}>
              Temps restant : {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Fermer</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 10,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#3333cc',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 100,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginLeft: 8,
  },
  value: {
    flex: 1,
    fontSize: 18,
    color: '#fff',
    marginLeft: 16,
  },
  statusWrapper: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  status: {
    fontSize: 14,
    fontWeight: '500',
  },
  validated: {
    color: '#28a745',
  },
  pending: {
    color: '#dc3545',
  },
  button: {
    backgroundColor: '#4cc6f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 16,
    minHeight: 50,
    shadowColor: '#4cc6f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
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
  refreshButton: {
    backgroundColor: '#00FFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 24,
    minHeight: 50,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  errorStateText: {
    fontSize: 16,
    color: '#dc3545',
    marginTop: 16,
    textAlign: 'center',
    lineHeight: 24,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#001b48',
  },
  modalCode: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginVertical: 12,
  },
  modalInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#4cc6f1',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  
});