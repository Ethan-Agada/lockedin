import { Task } from "@/lib/supabase";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ThemedText } from "./themed-text";

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onAIAssist?: () => void;
}

export function TaskItem({ task, onPress, onAIAssist }: TaskItemProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.content}>
        <ThemedText
          style={styles.title}
          lightColor="#111827"
          darkColor="#1f1e1e"
        >
          {task.title}
        </ThemedText>
        {task.description && (
          <ThemedText
            style={styles.description}
            numberOfLines={2}
            lightColor="#4B5563"
            darkColor="#D1D5DB"
          >
            {task.description}
          </ThemedText>
        )}
        <View style={styles.meta}>
          {task.color && (
             <View style={[styles.colorTag, { backgroundColor: task.color }]} />
          )}
          {task.user_priority !== null && (
            <ThemedText style={styles.priority}>
              Priority: {task.user_priority}
            </ThemedText>
          )}
          {task.due_at && (
            <ThemedText
              style={styles.dueDate}
              lightColor="#6B7280"
              darkColor="#9CA3AF"
            >
              Due: {new Date(task.due_at).toLocaleDateString()}
            </ThemedText>
          )}
        </View>
      </View>
      {onAIAssist && task.ai_plan ? (
        <View style={styles.aiNote}>
          <ThemedText style={styles.aiNoteText}>
            AI suggested a plan for you
          </ThemedText>
        </View>
      ) : (
        onAIAssist && (
          <TouchableOpacity style={styles.aiButton} onPress={onAIAssist}>
            <ThemedText style={styles.aiButtonText}>✨ AI Assist</ThemedText>
          </TouchableOpacity>
        )
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  description: {
    fontSize: 15,
    color: "#6B7280",
    marginBottom: 12,
    lineHeight: 22,
  },
  meta: {
    flexDirection: "row",
    gap: 16,
    marginTop: 8,
    alignItems: "center",
  },
  priority: {
    fontSize: 13,
    color: "#1E40AF",
    fontWeight: "700",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  dueDate: {
    fontSize: 13,
    fontWeight: "500",
  },
  aiButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
    alignSelf: "flex-start",
    shadowColor: "#3B82F6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  aiButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  aiNote: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#ECFDF5",
    borderRadius: 10,
  },
  aiNoteText: {
    fontSize: 13,
    color: "#047857",
    fontWeight: "600",
  },
  colorTag: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
});
