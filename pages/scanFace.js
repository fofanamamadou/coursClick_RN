import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { launchCamera } from 'react-native-image-picker';
import axios from './axiosInstance';
import { useNavigation } from '@react-navigation/native';

export default function ScanFace() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleTakePhoto = async () => {
    launchCamera(
      {
        mediaType: 'photo',
        cameraType: 'front',
        quality: 0.8,
        saveToPhotos: false,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          Alert.alert('Erreur', response.errorMessage || 'Erreur lors de la capture');
          return;
        }
        if (response.assets && response.assets.length > 0) {
          setImage(response.assets[0]);
        }
      }
    );
  };

  const handleSend = async () => {
    if (!image) {
      Alert.alert('Erreur', 'Veuillez d\'abord prendre une photo.');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('image', {
      uri: image.uri,
      name: image.fileName || 'face.jpg',
      type: image.type || 'image/jpeg',
    });
    try {
      const res = await axios.post('face-auth/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Succès', 'Image envoyée avec succès !');
      // navigation.goBack(); // décommente si tu veux revenir après succès
    } catch (err) {
      Alert.alert('Erreur', "L'envoi a échoué. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan du visage</Text>
      </View>
      <View style={styles.container}>
        <Text style={styles.title}>Scan du visage</Text>
        <View style={styles.imageContainer}>
          {image ? (
            <Image source={{ uri: image.uri }} style={styles.image} />
          ) : (
            <MaterialIcons name="face" size={100} color="#4cc6f1" />
          )}
        </View>
        <TouchableOpacity style={styles.button} onPress={handleTakePhoto} disabled={loading}>
          <MaterialIcons name="camera-alt" size={24} color="#fff" />
          <Text style={styles.buttonText}>Prendre une photo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, !image && styles.buttonDisabled]}
          onPress={handleSend}
          disabled={!image || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialIcons name="send" size={24} color="#fff" />
              <Text style={styles.buttonText}>Envoyer</Text>
            </>
          )}
        </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#4cc6f1',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 32,
  },
  imageContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#002b6b',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    overflow: 'hidden',
  },
  image: {
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4cc6f1',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 20,
    minWidth: 180,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#001b48',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 16,
  },
  backButton: {
    padding: 4,
  },
}); 