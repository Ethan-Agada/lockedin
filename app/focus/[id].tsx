import { FocusView } from "@/components/focus-view";
import { TaskCompletionAnimation } from "@/components/task-completion-animation";
import { ThemedView } from "@/components/themed-view";
import { Task } from "@/lib/supabase";
import { deleteTask, generateAIPlan, getTask, updateTask } from "@/lib/tasks";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

export default function FocusScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [refiningPlan, setRefiningPlan] = useState(false);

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

  const handleRefinePlan = async () => {
    if (!task || refiningPlan) return;
    try {
      setRefiningPlan(true);
      const result = await generateAIPlan(
        task.id,
        task.title,
        task.description
      );
      setTask((current) =>
        current
          ? {
              ...current,
              ai_plan: result.plan,
              ai_priority: result.priority,
            }
          : current
      );
    } catch (error: any) {
      Alert.alert(
        "AI Error",
        error.message || "Failed to refine plan with AI. Please try again."
      );
    } finally {
      setRefiningPlan(false);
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
          onPress: () => {
            setShowCelebration(true);
          },
        },
      ]
    );
  };

  const handleCelebrationDone = async () => {
    if (!task) {
      router.back();
      return;
    }
    try {
      await deleteTask(task.id);
      Alert.alert("Task Completed!", "Great job! 🎉");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to complete task");
    } finally {
      setShowCelebration(false);
    }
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
        onRefinePlan={handleRefinePlan}
        refiningPlan={refiningPlan}
      />
      {showCelebration && task && (
        <View style={styles.overlay}>
          <TaskCompletionAnimation
            taskTitle={task.title}
            onComplete={handleCelebrationDone}
          />
        </View>
      )}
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
