import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { GlassView } from "@/components/ui/glass-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function EditProfileScreen() {
  const { user } = useAuth();
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || "");
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setAvatarUrl(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      let finalAvatarUrl = avatarUrl;

      // Upload image if it's a local file
      if (avatarUrl && !avatarUrl.startsWith('http')) {
        const fileExt = avatarUrl.split('.').pop()?.toLowerCase() ?? 'jpg';
        const fileName = `${user?.id}/${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        // Read file using new File System API (returns Uint8Array)
        const file = new File(avatarUrl);
        const fileData = await file.bytes();

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, fileData, {
            contentType: fileExt === 'png' ? 'image/png' : 'image/jpeg',
            upsert: true,
          });

        if (uploadError) {
          console.error("Upload Error:", uploadError);
          throw uploadError;
        }

        const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
        finalAvatarUrl = data.publicUrl;
      }

      const updates = {
        full_name: fullName,
        avatar_url: finalAvatarUrl,
      };

      const { error } = await supabase.auth.updateUser({
        data: updates,
      });

      if (error) throw error;

      if (user?.id) {
        const { error: profileError } = await supabase.from('profiles').update({
          full_name: fullName,
          avatar_url: finalAvatarUrl,
        }).eq('id', user.id);
        
        if (profileError) throw profileError;
      }

      router.back();
    } catch (error: any) {
      console.error("Profile Save Error:", error);
      Alert.alert("Error", `Failed to update profile: ${error.message || JSON.stringify(error)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText style={styles.cancelText}>Cancel</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Edit Profile</ThemedText>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            <ThemedText style={[styles.saveText, loading && styles.disabledText]}>
              Done
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.avatarSection}>
            <TouchableOpacity onPress={pickImage} style={styles.avatarPreview}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <ThemedText style={styles.avatarPlaceholderText}>
                    {fullName?.[0]?.toUpperCase() ?? "U"}
                  </ThemedText>
                </View>
              )}
              <View style={styles.editIconOverlay}>
                <IconSymbol name="pencil" size={16} color="#FFF" />
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={pickImage}>
              <ThemedText style={styles.changePhotoText}>
                Change Profile Photo
              </ThemedText>
            </TouchableOpacity>
          </View>

          <GlassView style={styles.inputGroup} intensity={20}>
            <View style={styles.inputContainer}>
              <ThemedText style={styles.label}>Name</ThemedText>
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your Name"
                placeholderTextColor={textSecondaryColor}
              />
            </View>

          </GlassView>

          <ThemedText style={styles.helperText}>
            This name will be visible to other users.(Soon)
          </ThemedText>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60, // Adjust for modal presentation if needed, or use safe area
  },
  cancelText: {
    fontSize: 17,
    opacity: 0.7,
  },
  saveText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#8B5CF6",
  },
  disabledText: {
    opacity: 0.5,
  },
  content: {
    padding: 20,
  },
  inputGroup: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    height: 56,
  },
  label: {
    width: 100,
    fontSize: 16,
    fontWeight: "500",
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginLeft: 16,
  },
  helperText: {
    fontSize: 13,
    opacity: 0.4,
    marginLeft: 16,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarPreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    position: 'relative',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  avatarPlaceholderText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: "center",
    lineHeight: 42,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  editIconOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#8B5CF6',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  changePhotoText: {
    color: '#8B5CF6',
    fontSize: 15,
    fontWeight: '600',
  },
});
