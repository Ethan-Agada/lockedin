import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    DarkTheme,
    DefaultTheme,
    Theme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import "react-native-reanimated";

import { AuthScreen } from "@/components/auth-screen";
import { OnboardingScreen } from "@/components/onboarding-screen";
import { Colors } from "@/constants/theme";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppThemeProvider, useAppTheme } from "@/lib/theme-context";
import { requestNotificationPermissions } from "@/lib/notifications";

export const unstable_settings = {
  anchor: "(tabs)",
};

const ONBOARDING_KEY = "lockedIn:onboardingComplete";

function AppContent() {
  const { user, loading } = useAuth();
  const [onboardingStatus, setOnboardingStatus] = useState<
    "loading" | "pending" | "done"
  >("loading");

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY)
      .then((value) => {
        setOnboardingStatus(value === "true" ? "done" : "pending");
      })
      .catch(() => setOnboardingStatus("pending"));
  }, []);

  // Request notification permissions when user is logged in
  useEffect(() => {
    if (user && onboardingStatus === "done") {
      requestNotificationPermissions();
    }
  }, [user, onboardingStatus]);

  const handleOnboardingFinish = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
    setOnboardingStatus("done");
  };

  if (onboardingStatus === "loading") {
    return null;
  }

  if (onboardingStatus === "pending") {
    return <OnboardingScreen onFinish={handleOnboardingFinish} />;
  }

  if (loading) {
    return null; // or a loading spinner
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="modal"
        options={{ presentation: "modal", title: "Modal" }}
      />
      <Stack.Screen
        name="focus/[id]"
        options={{ presentation: "card", title: "Focus" }}
      />
      <Stack.Screen
        name="edit-profile"
        options={{ presentation: "modal", headerShown: false }}
      />
    </Stack>
  );
}

function NavigationWrapper() {
  const { theme } = useAppTheme();

  const CustomLightTheme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.light.tint,
      background: Colors.light.background,
      card: Colors.light.card,
      text: Colors.light.text,
      border: Colors.light.border,
      notification: Colors.light.error,
    },
  };

  const CustomDarkTheme: Theme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: Colors.dark.tint,
      background: Colors.dark.background,
      card: Colors.dark.card,
      text: Colors.dark.text,
      border: Colors.dark.border,
      notification: Colors.dark.error,
    },
  };

  const CustomFunTheme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.fun.tint,
      background: Colors.fun.background,
      card: Colors.fun.card,
      text: Colors.fun.text,
      border: Colors.fun.border,
      notification: Colors.fun.error,
    },
  };

  const navTheme = 
    theme === 'dark' ? CustomDarkTheme : 
    theme === 'fun' ? CustomFunTheme : 
    CustomLightTheme;

  return (
    <ThemeProvider value={navTheme}>
      <View style={{ flex: 1, backgroundColor: navTheme.colors.background }}>
        <AppContent />
      </View>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppThemeProvider>
        <NavigationWrapper />
      </AppThemeProvider>
    </AuthProvider>
  );
}
