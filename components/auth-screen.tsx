import { useThemeColor } from "@/hooks/use-theme-color";
import { useAuth } from "@/lib/auth";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
} from "react-native";
import { ThemedText } from "./themed-text";
import { Colors } from "@/constants/theme";

const { width } = Dimensions.get("window");

export function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const primaryColor = useThemeColor({}, "primary");
  const backgroundColor = useThemeColor({}, "background");
  const inputBg = useThemeColor({}, "input");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "icon");
  const borderColor = "rgba(255,255,255,0.1)";

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password);
        Alert.alert("Success", "Check your email to confirm your account");
      } else {
        await signIn(email, password);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <LinearGradient
        colors={[
          backgroundColor,
          primaryColor + "15", // Very subtle primary tint
          primaryColor + "40", // Stronger tint at bottom
        ]}
        locations={[0, 0.6, 1]}
        style={styles.background}
      />
      
      {/* Decorative Orbs */}
      <View style={[styles.orb, { backgroundColor: primaryColor, opacity: 0.15, top: -100, right: -100, width: 300, height: 300 }]} />
      <View style={[styles.orb, { backgroundColor: primaryColor, opacity: 0.1, bottom: -50, left: -50, width: 200, height: 200 }]} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <ThemedText type="display" style={[styles.title, { color: primaryColor }]}>
                LockedIn
              </ThemedText>
            </View>
            <ThemedText type="subtitle" style={styles.subtitle}>
              {isSignUp ? "Create an account to get started" : "Welcome back, let's get focused"}
            </ThemedText>
          </View>

          <View style={[styles.card, { borderColor: borderColor, backgroundColor: Platform.OS === 'ios' ? 'rgba(255,255,255,0.03)' : inputBg }]}>
            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Email
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: inputBg, color: textColor, borderColor: borderColor },
                ]}
                placeholder="name@example.com"
                placeholderTextColor={placeholderColor}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemiBold" style={styles.label}>
                Password
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: inputBg, color: textColor, borderColor: borderColor },
                ]}
                placeholder="••••••••"
                placeholderTextColor={placeholderColor}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.button,
                { backgroundColor: primaryColor },
                loading && styles.buttonDisabled,
              ]}
              onPress={handleAuth}
              disabled={loading}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.buttonText}>
                {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Sign In"}
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <ThemedText style={{ opacity: 0.6 }}>
              {isSignUp
                ? "Already have an account? "
                : "Don't have an account? "}
            </ThemedText>
            <TouchableOpacity
              onPress={() => setIsSignUp(!isSignUp)}
              disabled={loading}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ThemedText type="link" style={{ fontWeight: "600", color: primaryColor }}>
                {isSignUp ? "Sign In" : "Sign Up"}
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  orb: {
    position: "absolute",
    borderRadius: 999,
    filter: 'blur(50px)', // Will work on web, might need fallback for native but opacity helps
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    marginBottom: 40,
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 16,
  },
  title: {
    textAlign: "center",
    fontSize: 42,
    fontWeight: "800",
    letterSpacing: -1,
  },
  subtitle: {
    textAlign: "center",
    opacity: 0.6,
    fontSize: 16,
    maxWidth: "80%",
  },
  card: {
    gap: 20,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    marginLeft: 4,
    fontSize: 14,
    opacity: 0.8,
  },
  input: {
    borderRadius: 16,
    padding: 18,
    fontSize: 16,
    borderWidth: 1,
  },
  button: {
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#000000ff",
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
