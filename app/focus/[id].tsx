import { FocusView } from "@/components/focus-view";
import { ThemedView } from "@/components/themed-view";
import { Task } from "@/lib/supabase";
import { completeTask, getTask, updateTask } from "@/lib/tasks";
import { useAuth } from "@/lib/auth";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

export default function FocusScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [id])
  );

  const loadTask = async () => {
    try {
      if (!id) return;
      const data = await getTask(id);
      setTask(data);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to load task");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityChange = async (priority: number) => {
    if (!task) return;
    try {
      const updated = await updateTask(task.id, { user_priority: priority });
      setTask(updated);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to update priority");
    }
  };

  const handleComplete = async () => {
    if (!task) return;

    Alert.alert(
      "Complete Task",
      "Are you sure you want to mark this task as complete?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Complete",
          style: "default",
          onPress: async () => {
            try {
              await completeTask(task.id);
              await refreshProfile();
              router.back();
            } catch (error: any) {
              Alert.alert("Error", error.message || "Failed to complete task");
            }
          },
        },
      ]
    );
  };

  if (loading || !task) {
    return (
      <ThemedView style={styles.center}>
         <Stack.Screen options={{ headerShown: false }} />
         {/* Loading state could be a spinner, but empty is fine for now */}
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <FocusView
        task={task}
        onPriorityChange={handlePriorityChange}
        onColorChange={async (color) => {
             if (!task) return;
             // Optimistic update
             setTask({ ...task, color });
             try {
                await updateTask(task.id, { color });
             } catch (e) {
                 // Revert or alert
                 console.error(e);
             }
        }}
        onComplete={handleComplete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
});
