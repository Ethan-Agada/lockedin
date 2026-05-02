import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { GlassView } from "@/components/ui/glass-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useAppTheme } from "@/lib/theme-context";
import { supabase } from "@/lib/supabase";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import React, { useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Switch,
    RefreshControl,
    TouchableOpacity,
    View,
    Platform,
    Linking,
} from "react-native";
import * as IntentLauncher from 'expo-intent-launcher';
import * as Application from 'expo-application';
const openNotificationSettings = () => {
  if (Platform.OS === 'ios') {
    // Opens app settings → Notifications
    Linking.openURL('app-settings:');
  } else {
    // Android: Opens notification settings directly
    IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.APP_NOTIFICATION_SETTINGS,
      {
        extra: {
          'android.provider.extra.APP_PACKAGE': Application.applicationId,
        },
      }
    );
  }
};

const openHelpCenter = () => {
  const email = 'info@bluhausagency.com';
  const subject = 'Help Center Support';
  const body = 'Hi, I need help with...';

  const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  Linking.openURL(mailtoUrl);
};


export default function ProfileScreen() {
  const { signOut, user, profile, refreshProfile } = useAuth();
  const { isFunMode, toggleFunMode, theme } = useAppTheme();
  const colors = Colors[theme === 'fun' ? 'fun' : 'dark']; // Default to dark aesthetic if not fun
  
  const fullName = profile?.full_name || user?.user_metadata?.full_name || "User";
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const isEarlyAdopter = profile?.is_verified === true || user?.user_metadata?.is_early_adopter === true;

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshProfile();
    await supabase.auth.refreshSession();
    setRefreshing(false);
  }, [refreshProfile]);

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
      supabase.auth.refreshSession();
    }, [])
  );

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (error: any) {
            Alert.alert("Error", error.message || "Failed to sign out");
          }
        },
      },
    ]);
  };

  const textColor = isFunMode ? '#000' : '#FFF';
  const subTextColor = isFunMode ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)';
  const iconBgOpacity = isFunMode ? 0.1 : 0.2;

  /*const handleTestOnboarding = async () => {
    await AsyncStorage.removeItem("lockedIn:onboardingComplete");
    Alert.alert(
      "Onboarding Reset",
      "The onboarding screen has been reset. Please fully restart the app to view it again."
    );
  };*/

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        contentContainerStyle={[styles.content, { paddingTop: Platform.OS === 'android' ? 80 : 20 }]}
        contentInset={{ top: Platform.OS === 'ios' ? 60 : 0 }}
        contentOffset={{ x: 0, y: Platform.OS === 'ios' ? -60 : 0 }}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor={textColor}
            progressViewOffset={60}
          />
        }
      >
        <View style={styles.header}>
          <ThemedText type="title">Profile</ThemedText>
        </View>

        {/* Profile Card */}
        <GlassView style={styles.profileCard} intensity={40}>
          <View style={styles.avatarContainer}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <LinearGradient
                colors={["#8B5CF6", "#EC4899"]}
                style={styles.avatar}
              >
                <ThemedText style={[styles.avatarText, { color: '#FFF' }]}>
                  {fullName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "U"}
                </ThemedText>
              </LinearGradient>
            )}
          </View>
          <View style={styles.nameContainer}>
            <ThemedText type="subtitle" style={[styles.displayName, { color: textColor, marginBottom: 0 }]}>
              {fullName}
            </ThemedText>
            {isEarlyAdopter && (
              <Image 
                source={require('@/assets/images/verification-badge.png')} 
                style={styles.verificationBadge} 
              />
            )}
          </View>
          <ThemedText style={[styles.email, { color: subTextColor }]}>
            {user?.email}
          </ThemedText>
          <ThemedText style={[styles.role, { color: '#FF9500', fontWeight: 'bold' }]}>
            🔥 {profile?.current_streak || 0} Day Streak
          </ThemedText>

          <TouchableOpacity 
            style={[
                styles.editButton, 
                { 
                    borderColor: isFunMode ? '#000' : 'rgba(255,255,255,0.2)',
                    backgroundColor: isFunMode ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)'
                }
            ]} 
            onPress={() => router.push("/edit-profile")}
          >
            <ThemedText style={[styles.editButtonText, { color: textColor }]}>Edit Profile</ThemedText>
          </TouchableOpacity>
        </GlassView>

        {/* Settings Groups */}
        <ThemedText style={[styles.sectionTitle, { color: subTextColor }]}>Settings</ThemedText>
        <GlassView style={styles.settingsGroup} intensity={20}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBox, { backgroundColor: `rgba(59, 130, 246, ${iconBgOpacity})` }]}>
                <IconSymbol name="sparkles" size={20} color="#60A5FA" />
            </View>
            <ThemedText style={[styles.settingText, { color: textColor }]}>Fun Mode</ThemedText>
            <Switch 
                value={isFunMode} 
                onValueChange={toggleFunMode}
                trackColor={{ false: "#767577", true: "#FF69B4" }}
                thumbColor={isFunMode ? "#FFFF00" : "#f4f3f4"}
                ios_backgroundColor="#3e3e3e"
            />
          </View>
          <View style={[styles.divider, { backgroundColor: isFunMode ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.05)' }]} />
          <TouchableOpacity style={styles.settingItem} onPress={openNotificationSettings} >
            <View style={[styles.iconBox, { backgroundColor: `rgba(16, 185, 129, ${iconBgOpacity})` }]}>
                <IconSymbol name="bell.fill" size={20} color="#34D399" />
            </View>
            <ThemedText style={[styles.settingText, { color: textColor }]}>Notifications</ThemedText>
            <IconSymbol name="chevron.right" size={20} color={subTextColor} />
          </TouchableOpacity>
        </GlassView>

        <ThemedText style={[styles.sectionTitle, { color: subTextColor }]}>Support</ThemedText>
        <GlassView style={styles.settingsGroup} intensity={20}>
          <TouchableOpacity style={styles.settingItem} onPress={openHelpCenter}>
             <View style={[styles.iconBox, { backgroundColor: `rgba(236, 72, 153, ${iconBgOpacity})` }]}>
                <IconSymbol name="questionmark.circle.fill" size={20} color="#F472B6" />
            </View>
            <ThemedText style={[styles.settingText, { color: textColor }]}>Help Center</ThemedText>
            <IconSymbol name="chevron.right" size={20} color={subTextColor} />
          </TouchableOpacity>
        </GlassView>

       {/* <ThemedText style={[styles.sectionTitle, { color: subTextColor, marginTop: 16 }]}>Developer Tools</ThemedText>
        <GlassView style={styles.settingsGroup} intensity={20}>
          <TouchableOpacity style={styles.settingItem} onPress={handleTestOnboarding}>
             <View style={[styles.iconBox, { backgroundColor: `rgba(245, 166, 35, ${iconBgOpacity})` }]}>
                <IconSymbol name="arrow.triangle.2.circlepath" size={20} color="#F5A623" />
            </View>
            <ThemedText style={[styles.settingText, { color: textColor }]}>Test Onboarding Screen</ThemedText>
            <IconSymbol name="chevron.right" size={20} color={subTextColor} />
          </TouchableOpacity>
        </GlassView>*/}

        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <ThemedText style={styles.signOutText}>Sign Out</ThemedText>
        </TouchableOpacity>
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  headerSpacer: {
    height: 60,
  },
  header: {
    marginBottom: 24,
  },
  profileCard: {
    alignItems: "center",
    padding: 32,
    borderRadius: 24,
    marginBottom: 32,
  },
  avatarContainer: {
    marginBottom: 16,
    shadowColor: "#EC4899",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    lineHeight: 38,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    justifyContent: 'center',
  },
  verificationBadge: {
    width: 36,
    height: 36,
    paddingRight: 12,
  },
  displayName: {
    fontSize: 22,
    fontWeight: "bold",
  },
  email: {
    fontSize: 16,
    marginBottom: 8,
  },
  role: {
    fontSize: 14,
    marginBottom: 24,
  },
  editButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 12,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  settingsGroup: {
    borderRadius: 20,
    marginBottom: 24,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 16,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    marginLeft: 68,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
    marginBottom: 32,
  },
  signOutText: {
    color: "#EF4444",
    fontWeight: "600",
    fontSize: 16,
  },
});
