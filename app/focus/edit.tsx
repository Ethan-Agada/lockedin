import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { getTask, updateTask } from "@/lib/tasks";
import { Task } from "@/lib/supabase";

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [task, setTask] = useState<Task | null>(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isDark = (color: string) => {
    const c = color.replace("#", "");
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return r * 0.299 + g * 0.587 + b * 0.114 < 186;
  };

  // Load task
  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const data = await getTask(id);
        if (data) {
          setTask(data);
          setDescription(data.description || "");
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load task details");
        router.back();
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSave = async () => {
    if (!task) return;
    try {
      setSaving(true);
      await updateTask(task.id, { description });
      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header config for Expo Router */}
      <Stack.Screen
        options={{
          headerShown: true,
          title: task?.title ?? "Edit Task",
          headerStyle: {
            backgroundColor: task?.color ?? "#FFF",
          },
          headerTintColor: task?.color ? (isDark(task.color) ? "#FFF" : "#000") : "#000",
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={{ opacity: saving ? 0.5 : 1 }}
            >
              <ThemedText style={styles.saveText}>Save</ThemedText>
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Add detailed notes here..."
          placeholderTextColor="#9CA3AF"
          autoFocus
          textAlignVertical="top"
        />
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  keyboardView: { flex: 1 },
  input: {
    flex: 1,
    padding: 20,
    fontSize: 17,
    lineHeight: 24,
    color: "#1F2937",
    textAlignVertical: "top",
  },
  cancelText: {
    fontSize: 17,
    color: "#EF4444",
    marginLeft: 16,
  },
  saveText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#3B82F6",
    marginRight: 16,
  },
});
