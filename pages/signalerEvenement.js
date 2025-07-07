import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
  Dimensions,
  SafeAreaView,
} from "react-native";
import { launchImageLibrary } from 'react-native-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import axios from "./axiosInstance";
import { useNavigation } from '@react-navigation/native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function SignalerEvenement() {
  const navigation = useNavigation();
  const [type, setType] = useState("absence");
  const [motif, setMotif] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");
  const [loading, setLoading] = useState(false);
  const [justificationDoc, setJustificationDoc] = useState(null);
  const [errors, setErrors] = useState({});

  // États pour les sélecteurs de date et heure
  const [showDateDebutPicker, setShowDateDebutPicker] = useState(false);
  const [showDateFinPicker, setShowDateFinPicker] = useState(false);
  const [showTimeDebutPicker, setShowTimeDebutPicker] = useState(false);
  const [showTimeFinPicker, setShowTimeFinPicker] = useState(false);

  // États pour les dates et heures sélectionnées
  const [selectedDateDebut, setSelectedDateDebut] = useState(new Date());
  const [selectedDateFin, setSelectedDateFin] = useState(new Date());
  const [selectedTimeDebut, setSelectedTimeDebut] = useState(new Date());
  const [selectedTimeFin, setSelectedTimeFin] = useState(new Date());

  // Fonction pour formater la date en dd/mm/yyyy
  const formatDate = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Fonction pour formater l'heure en HH:MM
  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Fonction pour convertir dd/mm/yyyy en yyyy-mm-dd
  const convertDateForBackend = (date) => {
    if (!date) return '';
    const [day, month, year] = date.split('/');
    return `${year}-${month}-${day}`;
  };

  // Gestionnaire pour le sélecteur de date de début
  const onDateDebutChange = (event, selectedDate) => {
    setShowDateDebutPicker(false);
    if (selectedDate) {
      setSelectedDateDebut(selectedDate);
      setDateDebut(formatDate(selectedDate));
    }
  };

  // Gestionnaire pour le sélecteur de date de fin
  const onDateFinChange = (event, selectedDate) => {
    setShowDateFinPicker(false);
    if (selectedDate) {
      setSelectedDateFin(selectedDate);
      setDateFin(formatDate(selectedDate));
    }
  };

  // Gestionnaire pour le sélecteur d'heure de début
  const onTimeDebutChange = (event, selectedTime) => {
    setShowTimeDebutPicker(false);
    if (selectedTime) {
      setSelectedTimeDebut(selectedTime);
      setHeureDebut(formatTime(selectedTime));
    }
  };

  // Gestionnaire pour le sélecteur d'heure de fin
  const onTimeFinChange = (event, selectedTime) => {
    setShowTimeFinPicker(false);
    if (selectedTime) {
      setSelectedTimeFin(selectedTime);
      setHeureFin(formatTime(selectedTime));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!motif) newErrors.motif = "Le motif est requis";

    if (type === "absence") {
      if (!dateDebut) {
        newErrors.dateDebut = "La date de début est requise";
      }

      if (!dateFin) {
        newErrors.dateFin = "La date de fin est requise";
      }

      if (dateDebut && dateFin) {
        const debut = new Date(convertDateForBackend(dateDebut));
        const fin = new Date(convertDateForBackend(dateFin));
        if (debut > fin) {
          newErrors.dateFin = "La date de fin doit être après la date de début";
        }
      }
    } else {
      if (!heureDebut) newErrors.heureDebut = "L'heure de début est requise";
      if (!heureFin) newErrors.heureFin = "L'heure de fin est requise";
      
      if (heureDebut && heureFin) {
        const debut = new Date(`2000-01-01T${heureDebut}:00`);
        const fin = new Date(`2000-01-01T${heureFin}:00`);
        if (debut >= fin) {
          newErrors.heureFin = "L'heure de fin doit être après l'heure de début";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const pickDocument = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'mixed',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
        quality: 1,
        selectionLimit: 1,
        includeExtra: true,
      });

      if (result.didCancel) {
        return;
      }

      if (result.errorCode) {
        Alert.alert("Erreur", `Erreur lors de la sélection: ${result.errorMessage || 'Erreur inconnue'}`);
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const selectedFile = result.assets[0];
        setJustificationDoc({
          uri: selectedFile.uri,
          name: selectedFile.fileName || selectedFile.uri.split('/').pop(),
          type: selectedFile.type,
          size: selectedFile.fileSize,
        });
      }
    } catch (err) {
      console.error('Erreur lors de la sélection du document:', err);
      Alert.alert("Erreur", "Impossible de sélectionner le document. Vérifiez les permissions de l'application.");
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (type === "absence") {
        const formData = new FormData();
        formData.append("motif", motif);
        formData.append("started_date", convertDateForBackend(dateDebut));
        formData.append("ended_date", convertDateForBackend(dateFin));
        if (justificationDoc) {
          formData.append("justification_document", {
            uri: justificationDoc.uri,
            name: justificationDoc.name,
            type: justificationDoc.type,
          });
        }
        await axios.post('absences', formData);
      } else {
        await axios.post('retards', {
          motif,
          started_time: heureDebut,
          ended_time: heureFin,
        });
      }

      Alert.alert(
        "Succès",
        `Votre ${type === "absence" ? "absence" : "retard"} a été enregistré avec succès`
      );
      // Reset form
      setMotif("");
      setDateDebut("");
      setDateFin("");
      setHeureDebut("");
      setHeureFin("");
      setJustificationDoc(null);
    } catch (error) {
      // Gestion spécifique des erreurs de réseau
      if (error.isNetworkError) {
        Alert.alert("Erreur de connexion", error.message);
        return;
      }
      
      if (error.response && error.response.status === 400) {
        Alert.alert("Erreur", "Données invalides. Vérifiez vos informations.");
      } else if (error.response && error.response.status === 500) {
        Alert.alert("Erreur", "Problème avec le serveur. Veuillez réessayer plus tard.");
      } else {
        Alert.alert(
          "Erreur",
          error.response?.data?.message || "Une erreur est survenue lors de l'enregistrement"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Composant pour le sélecteur de date
  const DateSelector = ({ 
    label, 
    value, 
    onPress, 
    error, 
    placeholder = "Sélectionner une date",
    icon = "calendar-today"
  }) => (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dateTimeButton, error && styles.inputError]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.dateTimeButtonContent}>
          <MaterialIcons name={icon} size={24} color="#4cc6f1" />
          <Text style={[styles.dateTimeButtonText, !value && styles.placeholderText]}>
            {value || placeholder}
          </Text>
          <MaterialIcons name="keyboard-arrow-down" size={24} color="#4cc6f1" />
        </View>
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  // Composant pour le sélecteur d'heure
  const TimeSelector = ({ 
    label, 
    value, 
    onPress, 
    error, 
    placeholder = "Sélectionner une heure",
    icon = "access-time"
  }) => (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dateTimeButton, error && styles.inputError]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.dateTimeButtonContent}>
          <MaterialIcons name={icon} size={24} color="#4cc6f1" />
          <Text style={[styles.dateTimeButtonText, !value && styles.placeholderText]}>
            {value || placeholder}
          </Text>
          <MaterialIcons name="keyboard-arrow-down" size={24} color="#4cc6f1" />
        </View>
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Signaler un événement</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Signaler un événement</Text>

          <View style={styles.switchContainer}>
            <TouchableOpacity
              onPress={() => setType("absence")}
              style={[styles.switchButton, type === "absence" && styles.active]}
            >
              <Text style={[styles.switchText, type === "absence" && styles.activeText]}>
                Absence
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setType("retard")}
              style={[styles.switchButton, type === "retard" && styles.active]}
            >
              <Text style={[styles.switchText, type === "retard" && styles.activeText]}>
                Retard
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Motif</Text>
            <TextInput
              style={[styles.input, errors.motif && styles.inputError]}
              placeholder="Entrez le motif"
              value={motif}
              onChangeText={setMotif}
              multiline
            />
            {errors.motif && <Text style={styles.errorText}>{errors.motif}</Text>}
          </View>

          {type === "absence" ? (
            <>
              <DateSelector
                label="Date de début"
                value={dateDebut}
                onPress={() => setShowDateDebutPicker(true)}
                error={errors.dateDebut}
                icon="event"
              />

              <DateSelector
                label="Date de fin"
                value={dateFin}
                onPress={() => setShowDateFinPicker(true)}
                error={errors.dateFin}
                icon="event"
              />

              <TouchableOpacity style={styles.docButton} onPress={pickDocument}>
                <MaterialIcons name="attach-file" size={24} color="#fff" />
                <Text style={styles.docButtonText}>
                  {justificationDoc ? 
                    `Document sélectionné: ${justificationDoc.name}` : 
                    "Ajouter un justificatif"
                  }
                </Text>
                {justificationDoc && (
                  <Text style={styles.docInfoText}>
                    Taille: {justificationDoc.size ? `${Math.round(justificationDoc.size / 1024)} KB` : 'N/A'}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TimeSelector
                label="Heure de début"
                value={heureDebut}
                onPress={() => setShowTimeDebutPicker(true)}
                error={errors.heureDebut}
                icon="schedule"
              />

              <TimeSelector
                label="Heure de fin"
                value={heureFin}
                onPress={() => setShowTimeFinPicker(true)}
                error={errors.heureFin}
                icon="schedule"
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <MaterialIcons name="send" size={24} color="#fff" />
                <Text style={styles.submitText}>Soumettre</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Sélecteurs de date et heure */}
        {showDateDebutPicker && (
          <DateTimePicker
            value={selectedDateDebut}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateDebutChange}
            maximumDate={new Date(2030, 11, 31)}
            minimumDate={new Date(2020, 0, 1)}
          />
        )}

        {showDateFinPicker && (
          <DateTimePicker
            value={selectedDateFin}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateFinChange}
            maximumDate={new Date(2030, 11, 31)}
            minimumDate={new Date(2020, 0, 1)}
          />
        )}

        {showTimeDebutPicker && (
          <DateTimePicker
            value={selectedTimeDebut}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeDebutChange}
            is24Hour={true}
          />
        )}

        {showTimeFinPicker && (
          <DateTimePicker
            value={selectedTimeFin}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onTimeFinChange}
            is24Hour={true}
          />
        )}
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
    padding: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginLeft: 10,
  },
  content: {
    padding: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#4cc6f1',
    textAlign: "center",
  },
  switchContainer: {
    flexDirection: "row",
    marginBottom: 30,
    backgroundColor: '#002b6b',
    borderRadius: 12,
    padding: 4,
  },
  switchButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  active: {
    backgroundColor: '#009DFF',
  },
  switchText: {
    fontWeight: 'bold',
    color: '#fff',
    fontSize: 16,
  },
  activeText: {
    color: '#fff',
  },
  formGroup: {
    marginBottom: 30,
  },
  label: {
    color: '#4cc6f1',
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#003366',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#001b48',
    minHeight: 50,
  },
  inputError: {
    borderColor: '#dc3545',
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
    marginTop: 4,
  },
  dateTimeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#003366',
    borderRadius: 8,
    padding: 15,
    minHeight: 50,
  },
  dateTimeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateTimeButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#001b48',
    marginLeft: 12,
  },
  placeholderText: {
    color: '#aaaaaa',
  },
  docButton: {
    backgroundColor: '#003366',
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 30,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  docButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
    marginLeft: 8,
  },
  docInfoText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.8,
  },
  submitButton: {
    backgroundColor: '#009DFF',
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});
