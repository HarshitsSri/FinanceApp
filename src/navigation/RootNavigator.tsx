import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import LoginScreen from '../features/auth/screens/LoginScreen';
import SignupScreen from '../features/auth/screens/SignupScreen';
import { MainTabNavigator } from './MainTabNavigator';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { user, initializing, refresh } = useAuth();

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login">
              {props => <LoginScreen {...props} onAuthenticated={refresh} />}
            </Stack.Screen>
            <Stack.Screen name="Signup">
              {props => <SignupScreen {...props} onAuthenticated={refresh} />}
            </Stack.Screen>
          </>
        ) : (
          <Stack.Screen name="Main">
            {() => <MainTabNavigator onSignedOut={refresh} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
  // AsyncStorage has no built-in change listener like Firebase's
  // onAuthStateChanged, so sign-in/sign-up/sign-out screens explicitly call
  // `refresh` (passed down as a prop) to re-check the stored JWT and
  // re-render this navigator into the right stack.
}
