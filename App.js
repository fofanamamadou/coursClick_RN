import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Pages
import Welcome from './pages/welcome';
import Accueil from './pages/accueil';
import Planning from './pages/planning';
import InfosUtiles from './pages/infosUtiles';
import SignalerEvenement from './pages/signalerEvenement';
import ConsulterPresence from './pages/consultationPresence';
import LoginScreen from './pages/login';

import AuthLoadingScreen from './pages/authLoading';
import ConsulteEmploisTemps from './pages/consulteEmploisTemps';
import CustomDrawer from './components/customDrawer';

import ValidatePresence from './pages/validatePresence';

// Components
import NetworkStatus from './components/NetworkStatus';

// Utils
import { initializeNetworkMonitoring } from './utils/networkUtils';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext'; // Importer le ToastProvider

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
        component={Accueil}
        options={{
          drawerLabel: 'Accueil',
        }}
      />
      <Drawer.Screen 
        name="Planning" 
        component={Planning}
        options={{
          drawerLabel: 'Planning',
        }}
      />
      <Drawer.Screen 
        name="Présence" 
        component={ConsulterPresence}
        options={{
          drawerLabel: 'Liste de présence',
        }}
      />
      <Drawer.Screen 
        name="Événement" 
        component={SignalerEvenement}
        options={{
          drawerLabel: 'Signaler un événement',
        }}
      />
      <Drawer.Screen 
        name="emplois" 
        component={ConsulteEmploisTemps}
        options={{
          drawerLabel: 'Emploi du temps',
        }}
      />
      <Drawer.Screen 
        name="infosUtiles" 
        component={InfosUtiles}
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
                <Stack.Screen name="ValidatePresence" component={ValidatePresence} />
              </Stack.Navigator>
            </NavigationContainer>
          </ToastProvider>
        </AuthProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}