import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { addNetworkListener, getNetworkState } from '../utils/networkUtils';

const NetworkStatus = () => {
  const [networkState, setNetworkState] = useState(getNetworkState());
  const [slideAnim] = useState(new Animated.Value(-100));

  useEffect(() => {
    // Écouter les changements de connectivité
    const unsubscribe = addNetworkListener((state) => {
      setNetworkState(state);
      
      // Animation d'apparition/disparition
      if (!state.isConnected) {
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      } else {
        Animated.spring(slideAnim, {
          toValue: -100,
          useNativeDriver: true,
        }).start();
      }
    });

    return unsubscribe;
  }, []);

  if (networkState.isConnected) {
    return null;
  }

  const getIconName = () => {
    switch (networkState.connectionType) {
      case 'wifi':
        return 'wifi-off';
      case 'cellular':
        return 'signal-cellular-off';
      case 'ethernet':
        return 'ethernet';
      default:
        return 'wifi-off';
    }
  };

  const getStatusText = () => {
    switch (networkState.connectionType) {
      case 'wifi':
        return 'Connexion WiFi perdue';
      case 'cellular':
        return 'Connexion mobile perdue';
      case 'ethernet':
        return 'Connexion câble perdue';
      default:
        return 'Aucune connexion internet';
    }
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <MaterialIcons name={getIconName()} size={20} color="#fff" />
      <Text style={styles.text}>{getStatusText()}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ff4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    zIndex: 1000,
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default NetworkStatus; 