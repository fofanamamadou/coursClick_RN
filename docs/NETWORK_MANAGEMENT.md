# Gestion de la Connectivité Réseau

## Vue d'ensemble

Ce projet utilise `@react-native-community/netinfo` pour gérer la connectivité réseau de manière complète et robuste.

## Composants principaux

### 1. `utils/networkUtils.js`
Utilitaires pour gérer la connectivité réseau :

- `initializeNetworkMonitoring()` : Initialise la surveillance de la connectivité
- `getNetworkState()` : Obtient l'état actuel de la connectivité
- `isDeviceConnected()` : Vérifie si l'appareil est connecté
- `checkConnectivityBeforeRequest()` : Vérifie la connectivité avant une requête
- `getNetworkErrorMessage()` : Génère des messages d'erreur personnalisés

### 2. `components/NetworkStatus.js`
Composant qui affiche une bannière en haut de l'écran quand la connexion est perdue.

### 3. `components/NetworkInfo.js`
Composant pour afficher l'état de la connectivité dans le drawer.

### 4. `components/RetryButton.js`
Bouton de retry pour les requêtes échouées.

### 5. `hooks/useNetworkStatus.js`
Hook personnalisé pour utiliser l'état de la connectivité dans les composants.

## Intégration avec Axios

L'instance axios a été améliorée pour :

1. **Vérifier la connectivité** avant chaque requête
2. **Gérer les erreurs de réseau** de manière spécifique
3. **Afficher des messages d'erreur** appropriés selon le type de problème

### Exemple d'utilisation :

```javascript
try {
  const response = await axios.get('/api/data');
  // Traitement des données
} catch (error) {
  if (error.isNetworkError) {
    Alert.alert('Erreur de connexion', error.message);
  } else if (error.response?.status === 401) {
    Alert.alert('Session expirée', 'Veuillez vous reconnecter.');
  } else {
    Alert.alert('Erreur', 'Une erreur est survenue.');
  }
}
```

## Fonctionnalités

### ✅ Surveillance en temps réel
- Détection automatique des changements de connectivité
- Alertes visuelles quand la connexion est perdue
- Indicateur de statut dans le drawer

### ✅ Gestion des erreurs
- Messages d'erreur personnalisés selon le type de problème
- Distinction entre erreurs réseau et erreurs serveur
- Boutons de retry pour les requêtes échouées

### ✅ Optimisations
- Vérification de connectivité avant chaque requête
- Timeout configuré (10 secondes)
- Gestion du cache avec validation de connectivité

### ✅ Interface utilisateur
- Bannière d'alerte animée
- Indicateur de statut dans le drawer
- Boutons de retry responsifs

## Types de connexion supportés

- **WiFi** : Connexion optimale
- **Cellular** : Connexion mobile
- **Ethernet** : Connexion câblée
- **Aucune connexion** : État hors ligne

## Messages d'erreur

### Erreurs de réseau
- "Aucune connexion internet disponible"
- "Erreur de connexion réseau"
- "La requête a expiré"

### Erreurs serveur
- **401** : Session expirée
- **404** : Ressource non trouvée
- **500** : Erreur serveur interne

## Configuration

### Timeout
```javascript
const axiosInstance = axios.create({
  timeout: 10000, // 10 secondes
});
```

### Permissions Android
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

## Utilisation dans les composants

### Hook useNetworkStatus
```javascript
import { useNetworkStatus } from '../hooks/useNetworkStatus';

const MyComponent = () => {
  const { isOnline, connectionType, statusMessage } = useNetworkStatus();
  
  return (
    <View>
      <Text>Statut: {statusMessage}</Text>
    </View>
  );
};
```

### Composant RetryButton
```javascript
import RetryButton from '../components/RetryButton';

const ErrorState = () => (
  <View>
    <Text>Erreur de chargement</Text>
    <RetryButton onRetry={handleRetry} message="Réessayer" />
  </View>
);
```

## Bonnes pratiques

1. **Toujours vérifier la connectivité** avant les requêtes importantes
2. **Utiliser les messages d'erreur personnalisés** pour une meilleure UX
3. **Implémenter des boutons de retry** pour les actions critiques
4. **Afficher l'état de la connectivité** dans l'interface
5. **Gérer le cache** en fonction de la connectivité

## Dépannage

### Problèmes courants

1. **Pas de détection de connectivité**
   - Vérifier que NetInfo est bien installé
   - Vérifier les permissions Android

2. **Alertes qui ne s'affichent pas**
   - Vérifier que `initializeNetworkMonitoring()` est appelé
   - Vérifier que le composant `NetworkStatus` est monté

3. **Erreurs axios persistantes**
   - Vérifier la configuration du timeout
   - Vérifier les intercepteurs axios

### Logs utiles
```javascript
import { getDetailedNetworkInfo } from '../utils/networkUtils';

const debugNetwork = async () => {
  const info = await getDetailedNetworkInfo();
  console.log('Network info:', info);
};
``` 