import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Mapbox from '@rnmapbox/maps';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { PreviewScreen } from './src/screens/PreviewScreen';
import { ZonePickerScreen } from './src/screens/ZonePickerScreen';
import type { RootStackParamList } from './src/types';

// Public token. Set EXPO_PUBLIC_MAPBOX_TOKEN in .env or app config.
Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '');

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Runart' }} />
        <Stack.Screen
          name="ZonePicker"
          component={ZonePickerScreen}
          options={{ title: 'Choose zone' }}
        />
        <Stack.Screen name="Preview" component={PreviewScreen} options={{ title: 'Preview' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
