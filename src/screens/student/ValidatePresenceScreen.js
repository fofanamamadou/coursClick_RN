import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator,
  PermissionsAndroid,
  Platform
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import studentService from '../../services/studentService';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useToast } from '../../contexts/ToastContext';
import { handleError } from '../../utils/errorHandler';

export default function ValidatePresence({ navigation }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      const auth = await Geolocation.requestAuthorization('whenInUse');
      return auth === 'granted';
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Permission de géolocalisation',
          message: 'Cette application a besoin de votre position pour valider votre présence.',
          buttonNeutral: 'Me demander plus tard',
          buttonNegative: 'Annuler',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const handleValidate = async () => {
    if (!code) {
      showToast('Veuillez entrer le code de la session.', 'error');
      return;
    }

    setLoading(true);

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setLoading(false);
      showToast('La permission de géolocalisation est nécessaire pour continuer.', 'error');
      return;
    }

    Geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const result = await studentService.validatePresence(code, latitude, longitude);
          if (result.success) {
            showToast(result.message, 'success');
            navigation.goBack();
          } else {
            showToast(result.error, 'error');
          }
        } catch (error) {
          const handledError = handleError(error);
          showToast(handledError.message, 'error');
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.log(error);
        showToast('Impossible de récupérer votre position.', 'error');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  return (
    <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
        </TouchableOpacity>
      <Text style={styles.title}>Valider ma présence</Text>
      <TextInput
        style={styles.input}
        placeholder="Entrez le code de session"
        placeholderTextColor="#888"
        value={code}
        onChangeText={setCode}
        editable={!loading}
      />
      <TouchableOpacity style={styles.button} onPress={handleValidate} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Valider</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#001b48',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#023e8a',
    borderRadius: 10,
    paddingHorizontal: 15,
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#0077b6',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});