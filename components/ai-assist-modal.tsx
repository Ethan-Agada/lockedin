import { Task } from "@/lib/supabase";
import { generateAIPlan, updateTask } from "@/lib/tasks";
import React, { useState } from "react";
import { ScrollView } from "react-native";

import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

interface AIAssistModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task;
  onUpdate: (updatedTask: Task) => void;
}

export function AIAssistModal({
  visible,
  onClose,
  task,
  onUpdate,
}: AIAssistModalProps) {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<typeof task.ai_plan>();
  const [priority, setPriority] = useState<number>();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateAIPlan(
        task.id,
        task.title,
        task.description
      );
      setPlan(result.plan);
      setPriority(result.priority);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to generate AI plan");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!plan || priority === undefined) return;

    try {
      const updated = await updateTask(task.id, {
        ai_plan: plan,
        ai_priority: priority,
        user_priority: priority, // Set user priority to AI's suggestion
      });
      onUpdate(updated);
      onClose();
      Alert.alert("Success", "AI plan applied!");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to apply plan");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>AI Assist</ThemedText>
          <TouchableOpacity onPress={onClose}>
            <ThemedText style={styles.closeButton}>✕</ThemedText>
          </TouchableOpacity>
        </View>

        {!plan && !loading && (
          <View style={styles.content}>
            <ThemedText style={styles.description}>
              Generate an AI-powered action plan for: "{task.title}"
            </ThemedText>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerate}
            >
              <ThemedText style={styles.generateButtonText}>
                Generate Plan ✨
              </ThemedText>
            </TouchableOpacity>
          </View>
        )}

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <ThemedText style={styles.loadingText}>
              Analyzing your task...
            </ThemedText>
          </View>
        )}

        {plan && priority !== undefined && (
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator
          >
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>
                Suggested Steps
              </ThemedText>

              {plan.steps?.map((step, index) => (
                <View key={index} style={styles.step}>
                  <ThemedText style={styles.stepNumber}>{index + 1}</ThemedText>
                  <View style={styles.stepContent}>
                    <ThemedText style={styles.stepText}>{step.text}</ThemedText>
                    {step.minutes > 0 && (
                      <ThemedText style={styles.stepMinutes}>
                        {step.minutes} min
                      </ThemedText>
                    )}
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>
                Priority Score
              </ThemedText>
              <View style={styles.priorityContainer}>
                <ThemedText style={styles.priorityValue}>{priority}</ThemedText>
              </View>
            </View>

            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <ThemedText style={styles.applyButtonText}>Apply Plan</ThemedText>
            </TouchableOpacity>
          </ScrollView>
        )}
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  closeButton: {
    fontSize: 24,
    color: "#6B7280",
  },
  content: {
    flex: 1,
    padding: 24,
  },
  description: {
    fontSize: 16,
    marginBottom: 24,
    color: "#6B7280",
  },
  generateButton: {
    backgroundColor: "#3B82F6",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  generateButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  step: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3B82F6",
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 32,
    fontWeight: "bold",
    marginRight: 12,
    fontSize: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepText: {
    fontSize: 16,
    marginBottom: 4,
  },
  stepMinutes: {
    fontSize: 14,
    color: "#6B7280",
  },
  priorityContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  priorityValue: {
    fontSize: 64,
    fontWeight: "800",
    color: "#3B82F6",
    letterSpacing: -2,
    lineHeight: 80,
    minHeight: 80,
    textAlign: "center",
  },
  applyButton: {
    backgroundColor: "#10B981",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },

  scrollContent: {
    paddingBottom: 32, // prevents Apply button from being cut off
  },
});
