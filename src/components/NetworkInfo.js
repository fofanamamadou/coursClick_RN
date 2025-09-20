import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const NetworkInfo = () => {
  const networkStatus = useNetworkStatus();

  if (!networkStatus.isConnected) {
    return (
      <View style={styles.container}>
        <MaterialIcons 
          name="wifi-off" 
          size={Math.max(16, screenWidth * 0.04)} 
          color="#ff4444" 
        />
        <Text style={styles.text}>Hors ligne</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MaterialIcons 
        name={networkStatus.statusIcon} 
        size={Math.max(16, screenWidth * 0.04)} 
        color={networkStatus.statusColor} 
      />
      <Text style={[styles.text, { color: networkStatus.statusColor }]}>
        {networkStatus.connectionType === 'wifi' ? 'WiFi' : 'Mobile'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.04,
    paddingVertical: screenHeight * 0.01,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: screenWidth * 0.02,
    marginHorizontal: screenWidth * 0.04,
    marginVertical: screenHeight * 0.01,
  },
  text: {
    fontSize: Math.max(12, screenWidth * 0.035),
    fontWeight: '500',
    marginLeft: screenWidth * 0.02,
  },
});

export default NetworkInfo; 