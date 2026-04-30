import { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { getUser } from './storage';
import CharacterSelectScreen from './screens/CharacterSelectScreen';
import HomeScreen from './screens/HomeScreen';
import GoalSetScreen from './screens/GoalSetScreen';
import GoalCompleteScreen from './screens/GoalCompleteScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    getUser().then(user => {
      setInitialRoute(user ? 'Home' : 'CharacterSelect');
    });
  }, []);

  if (!initialRoute) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerStyle: { backgroundColor: '#0D0D1A' }, headerTintColor: '#FFFFFF', headerTitleStyle: { fontWeight: 'bold' } }}
      >
        <Stack.Screen name="CharacterSelect" component={CharacterSelectScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="GoalSet" component={GoalSetScreen} options={{ title: "Tonight's Goals" }} />
        <Stack.Screen name="GoalComplete" component={GoalCompleteScreen} options={{ title: "How'd You Do?" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
