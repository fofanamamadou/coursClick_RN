import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const RetryButton = ({ onRetry, message = "Réessayer", style, textStyle }) => {
  return (
    <TouchableOpacity 
      style={[styles.button, style]} 
      onPress={onRetry}
      activeOpacity={0.7}
    >
      <MaterialIcons name="refresh" size={Math.max(16, screenWidth * 0.04)} color="#fff" />
      <Text style={[styles.text, textStyle]}>{message}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4cc6f1',
    paddingVertical: screenHeight * 0.015,
    paddingHorizontal: screenWidth * 0.06,
    borderRadius: screenWidth * 0.025,
    marginVertical: screenHeight * 0.01,
  },
  text: {
    color: '#fff',
    fontSize: Math.max(14, screenWidth * 0.04),
    fontWeight: '600',
    marginLeft: screenWidth * 0.02,
  },
});

export default RetryButton; 