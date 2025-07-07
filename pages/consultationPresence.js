import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  Image,
  Animated,
  Easing,
  Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function ConsulterPresence({ navigation: navigationProp }) {
  const navigation = navigationProp || useNavigation();
  const [presences, setPresences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date] = useState(new Date());
  const fadeAnim = useState(new Animated.Value(0))[0];

  // Mock data amélioré
  const mockPresences = [
    {
      id: 1,
      student_name: 'Zeinab',
      status: 'Présent',
      time: '09:00',
      avatar: 'https://scontent-cdg4-1.xx.fbcdn.net/v/t1.6435-9/131432252_271882734686926_77417288855113451_n.jpg?stp=dst-jpg_s960x960_tt6&_nc_cat=108&ccb=1-7&_nc_sid=cc71e4&_nc_eui2=AeEjhNXOkwv6IRzrXdUYcERc6oMjHX9eSXzqgyMdf15JfGKl51KOcqjnguJAmpElJK76ay7hlxHdRq_wp3vQE1i5&_nc_ohc=EHdUoAftydoQ7kNvwHQgQSU&_nc_oc=AdkJb96ip5UjoFgw0b0pob5BImQCt9VSeLGcX1LB2q_iH9bZJFXlz5WfO1EtMDlzTmQZhINY4akWc3Yk9t_Nklux&_nc_zt=23&_nc_ht=scontent-cdg4-1.xx&_nc_gid=XA-ku7FKJxtRlyGoDVByQg&oh=00_AfKAd5WvY5No7Sa4_yFSfVhOFuRgt1iU_7Vh0OuQn-R3fw&oe=6843F0FC'
    },
    {
      id: 2,
      student_name: 'Miss',
      status: 'Retard',
      time: '09:15',
      avatar: 'https://scontent-cdg4-3.xx.fbcdn.net/v/t39.30808-1/468794366_1058157079392817_3800892915258126365_n.jpg?stp=dst-jpg_s200x200_tt6&_nc_cat=106&ccb=1-7&_nc_sid=e99d92&_nc_eui2=AeEDpPior2P1httTOkNZLKmbo65q-2PDLbGjrmr7Y8MtscY94NdStlO5AcEXMlFlVmNAkuXEjRRn0TdBd9TKM5y_&_nc_ohc=4op8jkrwxQwQ7kNvwE6t2Bf&_nc_oc=Admr-aH8px5nUFzOJkPCyimReSYIpZrZshv02ddvIALkO3f3BOLaEhCcMj2KKi97_YwripImMQvHJb0jcjuXe6Uy&_nc_zt=24&_nc_ht=scontent-cdg4-3.xx&_nc_gid=XA-ku7FKJxtRlyGoDVByQg&oh=00_AfLTnbtHxIPVTTeP2njna4TgQ-365a5x_6sH5cmeVZxCiw&oe=682259B92'
    },
    {
      id: 3,
      student_name: 'Mr Beast',
      status: 'Absent',
      time: '--:--',
      avatar: 'https://www.facebook.com/photo/?fbid=839106100917662&set=a.243356280492650&__cft__[0]=AZX1EJ3cHEF2cLlNFrjkUzJIVe-somhmdtzDKfaRS6NT_ai1F5cRJQM5vOIKc2YvAjIRmlzCUlMgXnnRBNB2mwqRO4Qwe_sntlabTok8cQGE0Ysy18IPWMyC89FWm0HYV23hyL2tvXKo--Nced9vmAAtCz0v03nm2CDRzzSIegOwLM9MUZ3ru6f7X63fGq63JhQLGUt83zoccInMT_4xmR4pTFcBvn2cehi28Mxna2nU1w&__tn__=EH-y-R'
    },
    {
      id: 4,
      student_name: 'Sophie Martin',
      status: 'Présent',
      time: '08:55',
      avatar: 'https://i.pravatar.cc/150?img=4'
    },
    {
      id: 5,
      student_name: 'Lucie Bernard',
      status: 'Absent',
      time: '--:--',
      avatar: 'https://i.pravatar.cc/150?img=5'
    }
  ];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      easing: Easing.ease,
      useNativeDriver: true
    }).start();

    setTimeout(() => {
      setPresences(mockPresences);
      setLoading(false);
    }, 1500);
  }, []);

  const handleExportPDF = () => {
    Alert.alert('Export PDF', 'Fonctionnalité à implémenter');
  };

  const renderItem = ({ item }) => (
    <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
      <Image
        source={{ uri: item.avatar }}
        style={styles.avatar}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{item.student_name}</Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusIndicator,
            {
              backgroundColor:
                item.status === 'Présent' ? '#28a74544' :
                item.status === 'Absent' ? '#dc354544' : '#ffc10744'
            }
          ]}>
            <Text style={[
              styles.status,
              {
                color:
                  item.status === 'Présent' ? '#28a745' :
                  item.status === 'Absent' ? '#dc3545' : '#ffc107'
              }
            ]}>
              {item.status}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.timeContainer}>
        <Text style={styles.timeLabel}>HORAIRE</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00FFFF" />
        <Text style={styles.loadingText}>Chargement des données...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={28} color="#4cc6f1" />
        </TouchableOpacity>
        <Text style={styles.title}>Liste de Présence</Text>
        <View style={styles.dateContainer}>
          <Text style={styles.dateDay}>{date.toLocaleDateString('fr-FR', { weekday: 'long' })}</Text>
          <Text style={styles.date}>{date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
        </View>
      </View>

      <FlatList
        data={presences}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* <TouchableOpacity 
        style={styles.exportButton} 
        onPress={handleExportPDF}
        activeOpacity={0.8}
      >
        <Text style={styles.exportText}>📑 Exporter le rapport</Text>
      </TouchableOpacity> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001b48',
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#001b48',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#cccccc',
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: '#4cc6f1',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateDay: {
    color: '#4cc6f1',
    fontSize: 16,
    fontWeight: '600',
  },
  date: {
    color: '#cccccc',
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3333cc',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    minHeight: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 20,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 8,
  },
  status: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  timeLabel: {
    fontSize: 12,
    color: '#cccccc',
    fontWeight: '500',
    marginBottom: 4,
  },
  time: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4cc6f1',
  },
  listContent: {
    paddingBottom: 24,
  },
});
