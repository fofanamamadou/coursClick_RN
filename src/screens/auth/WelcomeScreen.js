import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  Animated,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export default function Welcome() {
  const navigation = useNavigation();
  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(-100);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Image 
            source={require('../../assets/logo_coursclick_on_blue.png')} 
            style={styles.logo}
          />
          
          <View style={styles.welcomeTextContainer}>
            <Text style={styles.welcomeText}>Bienvenue sur</Text>
            <Text style={styles.appName}>Cours click App Mobile</Text>
            <Text style={styles.slogan} numberOfLines={2} adjustsFontSizeToFit>
              Votre avenir, en un clic
            </Text>
          </View>

          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <MaterialIcons name="check-circle" size={28} color="#00FFFF" />
              <Text style={styles.featureText}>Validation de présence</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialIcons name="schedule" size={28} color="#00FFFF" />
              <Text style={styles.featureText}>Gestion des présences</Text>
            </View>
            <View style={styles.featureItem}>
              <MaterialIcons name="event" size={28} color="#00FFFF" />
              <Text style={styles.featureText}>Planning en temps réel</Text>
            </View>
          </View>

          {/* <TouchableOpacity 
            style={styles.startButton}
            onPress={() => {
              navigation.navigate('Login');
            }}
            activeOpacity={0.7}
          > */}
          <TouchableOpacity 
            style={styles.startButton}
            onPress={() => {
              console.log("Redirection vers Login");
              navigation.navigate('Login');
            }}
          >

            <Text style={styles.startButtonText}>Commencer</Text>
            <MaterialIcons name="arrow-forward" size={28} color="#001b48" />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View 
          style={[
            styles.bottomDecoration,
            {
              opacity: fadeAnim
            }
          ]}
        >
          <View style={styles.circle} />
          <View style={[styles.circle, styles.circle2]} />
          <View style={[styles.circle, styles.circle3]} />
        </Animated.View>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    width: width * 0.5,
    height: width * 0.5,
    resizeMode: 'contain',
    marginBottom: 30,
  },
  welcomeTextContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '300',
  },
  appName: {
    color: '#4cc6f1',
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  slogan: {
    color: '#00FFFF',
    fontSize: 16,
    fontStyle: 'italic',
    flexWrap: 'wrap',
    textAlign: 'center',
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3333cc4D',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#00FFFF',
  },
  featureText: {
    color: '#fff',
    marginLeft: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  startButton: {
    backgroundColor: '#00FFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 22,
    marginTop: 16,
    minHeight: 50,
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  startButtonText: {
    color: '#001b48',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 16,
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: -height * 0.15,
    left: -width * 0.2,
    right: -width * 0.2,
    height: height * 0.4,
    pointerEvents: 'none', 
  },
  circle: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#4cc6f11A',
    bottom: 0,
    left: width * 0.2,
  },
  circle2: {
    width: width * 0.6,
    height: width * 0.6,
    backgroundColor: '#00FFFF1A',
    left: width * 0.1,
  },
  circle3: {
    width: width * 0.4,
    height: width * 0.4,
    backgroundColor: '#00CFFF1A',
    left: width * 0.3,
  },
}); 