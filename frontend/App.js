// App.js
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";

import OnboardingScreen from "./src/screens/OnboardingScreen";
import ConfigScreen from "./src/screens/ConfigScreen";
import LockScreenMode from "./src/screens/LockScreenMode";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Onboarding"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Config" component={ConfigScreen} />
          <Stack.Screen name="LockScreen" component={LockScreenMode} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
