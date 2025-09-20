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
  SafeAreaView,
  Modal,
  Pressable,
  Alert,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { handleError } from '../../utils/errorHandler';
import { useToast } from '../../contexts/ToastContext';
import studentService from '../../services/studentService';
import * as DocumentPicker from 'expo-document-picker';
import { getFileName } from '../../utils/fileUtils';
import { format } from 'date-fns';

const { width: screenWidth } = Dimensions.get('window');

export default function Absences({ navigation: navigationProp }) {
  const navigation = navigationProp || useNavigation();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [absences, setAbsences] = useState([]);
  const [selectedAbsence, setSelectedAbsence] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [justificationDocument, setJustificationDocument] = useState(null);
  const [justifying, setJustifying] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
    fetchAbsences();
  }, []);

  const fetchAbsences = async () => {
    setLoading(true);
    try {
      const response = await studentService.getAbsences();
      if (response.success) {
        setAbsences(response.data);
      } else {
        showToast(response.error, 'error');
        setAbsences([]);
      }
    } catch (error) {
      const { message } = handleError(error, 'absences.fetchAbsences');
      showToast(message, 'error');
      setAbsences([]);
    } finally {
      setLoading(false);
    }
  };

  const handleJustifierPress = (absence) => {
    setSelectedAbsence(absence);
    setModalVisible(true);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
      });

      if (result.canceled) {
        return;
      }

      setJustificationDocument(result.assets[0]);
    } catch (error) {
      console.error('Erreur lors de la sélection du document:', error);
      showToast('Erreur lors de la sélection du document.', 'error');
    }
  };

  const submitJustification = async () => {
    if (!justificationDocument) {
      Alert.alert('Justificatif manquant', 'Veuillez sélectionner un document pour justifier votre absence.');
      return;
    }

    setJustifying(true);
    const formData = new FormData();
    const uri = Platform.OS === 'android' ? justificationDocument.uri : justificationDocument.uri.replace('file://', '');
    formData.append('justificatif_document', {
      uri,
      name: getFileName(uri),
      type: justificationDocument.mimeType,
    });
    
    try {
      const response = await studentService.justifierAbsence(selectedAbsence.id, formData);
      if (response.success) {
        showToast(response.message, 'success');
        setModalVisible(false);
        setJustificationDocument(null);
        fetchAbsences();
      } else {
        showToast(response.error, 'error');
      }
    } catch (error) {
      const { message } = handleError(error, 'absences.submitJustification');
      showToast(message, 'error');
    } finally {
      setJustifying(false);
    }
  };

  const getStatusStyles = (statut) => {
    switch (statut) {
      case 'APPROUVEE':
        return { text: 'Approuvée', color: '#00cc66', backgroundColor: 'rgba(0, 204, 102, 0.1)' };
      case 'EN_ATTENTE':
        return { text: 'En attente', color: '#ff9933', backgroundColor: 'rgba(255, 153, 51, 0.1)' };
      case 'REFUSEE':
        return { text: 'Refusée', color: '#ff3300', backgroundColor: 'rgba(255, 51, 0, 0.1)' };
      case 'NON_JUSTIFIEE':
      default:
        return { text: 'Non justifiée', color: '#ff3300', backgroundColor: 'rgba(255, 51, 0, 0.1)' };
    }
  };

  const renderAbsenceItem = ({ item }) => {
    const statusStyle = getStatusStyles(item.statut);
    return (
      <Animated.View style={[styles.absenceItem, { opacity: fadeAnim }]}>
        <View style={styles.detailsContainer}>
          <Text style={styles.courseTitle}>
            {item.planning?.module_details?.name || 'Cours non spécifié'}
          </Text>
          <Text style={styles.infoText}>
            Date : {format(new Date(item.planning.date), 'dd MMMM yyyy')}
          </Text>
          <Text style={styles.infoText}>
            Heure : {item.planning?.horaire_details?.time_start_course?.substring(0, 5)} - {item.planning?.horaire_details?.time_end_course?.substring(0, 5)}
          </Text>
        </View>
        <View style={styles.actionContainer}>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {statusStyle.text}
            </Text>
          </View>
          {item.statut === 'NON_JUSTIFIEE' && (
            <TouchableOpacity
              style={styles.justifyButton}
              onPress={() => handleJustifierPress(item)}
            >
              <Text style={styles.justifyButtonText}>Justifier</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <MaterialIcons name="check-circle-outline" size={80} color="#00cc66" />
      <Text style={styles.emptyStateText}>Aucune absence enregistrée</Text>
      <Text style={styles.emptyStateSubText}>
        Continuez ainsi, votre assiduité est excellente !
      </Text>
    </View>
  );

  const LoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4cc6f1" />
      <Text style={styles.loadingText}>Chargement de vos absences...</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
          </TouchableOpacity>
          <MaterialIcons name="error-outline" size={28} color="#ff3300" style={{ marginLeft: 8 }} />
          <Text style={styles.headerTitle}>Mes Absences</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchAbsences}>
            <MaterialIcons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        {loading ? (
          <LoadingState />
        ) : absences.length === 0 ? (
          <EmptyState />
        ) : (
          <FlatList
            data={absences}
            renderItem={renderAbsenceItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(!modalVisible);
            setJustificationDocument(null);
          }}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Justifier une absence</Text>
              <Text style={styles.modalText}>
                Justification pour : {selectedAbsence?.planning?.module_details?.name} le{' '}
                {selectedAbsence && format(new Date(selectedAbsence.planning.date), 'dd/MM/yyyy')}
              </Text>
              <TouchableOpacity style={styles.filePickerButton} onPress={pickDocument}>
                <MaterialIcons name="attach-file" size={24} color="#4cc6f1" />
                <Text style={styles.filePickerButtonText}>
                  {justificationDocument ? getFileName(justificationDocument.uri) : "Sélectionner un justificatif (PDF, Image)"}
                </Text>
              </TouchableOpacity>
              <Pressable
                style={[styles.button, styles.buttonClose]}
                onPress={submitJustification}
                disabled={justifying}
              >
                {justifying ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.textStyle}>Envoyer le justificatif</Text>
                )}
              </Pressable>
              <Pressable
                style={[styles.button, styles.buttonCancel]}
                onPress={() => {
                  setModalVisible(false);
                  setJustificationDocument(null);
                }}
              >
                <Text style={styles.textStyle}>Annuler</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
    color: '#fff',
    textAlign: 'center',
  },
  refreshButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  listContainer: {
    padding: 16,
  },
  absenceItem: {
    backgroundColor: '#002b6b',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  detailsContainer: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#cccccc',
  },
  actionContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  justifyButton: {
    backgroundColor: '#4cc6f1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  justifyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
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
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: '#002b6b',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: screenWidth * 0.9,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4cc6f1',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    color: '#cccccc',
    fontSize: 16,
  },
  filePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    marginBottom: 20,
  },
  filePickerButtonText: {
    color: '#4cc6f1',
    marginLeft: 10,
    flex: 1,
  },
  button: {
    borderRadius: 10,
    padding: 15,
    elevation: 2,
    width: '100%',
    marginBottom: 10,
  },
  buttonClose: {
    backgroundColor: '#4cc6f1',
  },
  buttonCancel: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});