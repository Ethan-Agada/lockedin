import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { getTask, updateTask } from "@/lib/tasks";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from "react-native";

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTask();
  }, [id]);

  const loadTask = async () => {
    try {
      if (!id) return;
      const task = await getTask(id);
      if (task) {
        setDescription(task.description || "");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load task details");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id) return;
    try {
      setSaving(true);
      await updateTask(id, { description });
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
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Edit Note",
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
  container: {
    flex: 1,
    backgroundColor: "#fff", // Light mode specifically
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  keyboardView: {
    flex: 1,
  },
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
    color: "#EF4444", // Red for cancel
  },
  saveText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#3B82F6", // Blue for save
  },
});
