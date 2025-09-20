import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Welcome from './src/screens/auth/WelcomeScreen';
import HomeScreen from './src/screens/common/HomeScreen';
import PlanningScreen from './src/screens/teacher/PlanningScreen';
import UsefulInfoScreen from './src/screens/common/UsefulInfoScreen';
import AbsencesScreen from './src/screens/student/AbsencesScreen';
import PresenceScreen from './src/screens/teacher/PresenceScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import AuthLoadingScreen from './src/screens/auth/AuthLoadingScreen';
import TimetableScreen from './src/screens/common/TimetableScreen';
import CustomDrawer from './src/components/customDrawer';
import ValidatePresenceScreen from './src/screens/student/ValidatePresenceScreen';

// Components
import NetworkStatus from './src/components/NetworkStatus';

// Utils
import { initializeNetworkMonitoring } from './src/utils/networkUtils';
import { AuthProvider } from './src/contexts/AuthContext';
import { ToastProvider } from './src/contexts/ToastContext'; // Importer le ToastProvider

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

function DrawerNavigation() {
  return (
    <Drawer.Navigator 
      drawerContent={(props) => <CustomDrawer {...props} />}
      screenOptions={{ 
        headerShown: false,
        drawerStyle: {
          backgroundColor: '#001b48',
          width: '75%',
        },
        drawerType: 'front',
        overlayColor: 'rgba(0,0,0,0.7)',
        swipeEnabled: true,
        drawerLabelStyle: {
          color: '#fff',
        },
        gestureEnabled: true,
        gestureResponseDistance: 50,
        keyboardDismissMode: 'on-drag',
      }}
    >
      <Drawer.Screen 
        name="accueil" 
        component={HomeScreen}
        options={{
          drawerLabel: 'Accueil',
        }}
      />
      <Drawer.Screen 
        name="Planning" 
        component={PlanningScreen}
        options={{
          drawerLabel: 'Planning',
        }}
      />
      <Drawer.Screen 
        name="Présence" 
        component={PresenceScreen}
        options={{
          drawerLabel: 'Liste de présence',
        }}
      />
      <Drawer.Screen 
        name="Absences" 
        component={AbsencesScreen}
        options={{
          drawerLabel: 'Mes Absences',
        }}
      />
      <Drawer.Screen 
        name="emplois" 
        component={TimetableScreen}
        options={{
          drawerLabel: 'Emploi du temps',
        }}
      />
      <Drawer.Screen 
        name="infosUtiles" 
        component={UsefulInfoScreen}
        options={{
          drawerLabel: 'Infos utiles',
        }}
      />
    </Drawer.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    // Initialiser la surveillance de la connectivité réseau
    const unsubscribe = initializeNetworkMonitoring();
    
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <AuthProvider>
          <ToastProvider>
            <NavigationContainer>
              <NetworkStatus />
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} />
                <Stack.Screen name="Welcome" component={Welcome} />
                <Stack.Screen name="Login" component={LoginScreen} />
                
                <Stack.Screen name="Main" component={DrawerNavigation} />
                <Stack.Screen name="ValidatePresence" component={ValidatePresenceScreen} />
              </Stack.Navigator>
            </NavigationContainer>
          </ToastProvider>
        </AuthProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}