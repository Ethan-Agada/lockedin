import { Task } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrioritySlider } from "./priority-slider";

// Defined colors for the note
const NOTE_COLORS = [
  { id: "pink", value: "#FDA4AF" },
  { id: "yellow", value: "#FCD34D" },
  { id: "green", value: "#86EFAC" },
  { id: "blue", value: "#93C5FD" },
  { id: "purple", value: "#C4B5FD" },
];

interface FocusViewProps {
  task: Task;
  onPriorityChange: (priority: number) => void;
  onColorChange: (color: string) => void;
  onComplete: () => void;
  onRefinePlan: () => void;
  refiningPlan: boolean;
}

const { width, height } = Dimensions.get("window");
const SHEET_MAX_HEIGHT = 400;
const SHEET_MIN_HEIGHT = 140; // Increased to ensure buttons are fully visible

export function FocusView({ task, onPriorityChange, onColorChange, onComplete }: FocusViewProps) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(task.color || NOTE_COLORS[1].value); // Default or saved
  const [noteText, setNoteText] = useState(task.title);
  const [localPriority, setLocalPriority] = useState(
    task.user_priority ?? task.ai_priority ?? 50
  );

  // Sheet Animation
  const translateY = useSharedValue(0); 
  const context = useSharedValue({ y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalPriority(task.user_priority ?? task.ai_priority ?? 50);
    if (task.color) setSelectedColor(task.color);
  }, [task.user_priority, task.ai_priority, task.color]);

  // Initial render: collapsed
  useEffect(() => {
     translateY.value = withSpring(SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT);
  }, []);

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      translateY.value = Math.max(0, Math.min(
          SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT, 
          context.value.y + event.translationY
      ));
    })
    .onEnd((event) => {
      if (event.velocityY > 500 || event.translationY > 50) {
          // Collapse
          translateY.value = withSpring(SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT);
          runOnJS(setIsExpanded)(false);
      } else if (event.velocityY < -500 || event.translationY < -50) {
          // Expand
          translateY.value = withSpring(0);
          runOnJS(setIsExpanded)(true);
      } else {
          // Snap to closest
          const midPoint = (SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT) / 2;
          const shouldCollapse = translateY.value > midPoint;
          translateY.value = withSpring(
              shouldCollapse ? SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT : 0
          );
          runOnJS(setIsExpanded)(!shouldCollapse);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Fade out content when collapsed
  const contentStyle = useAnimatedStyle(() => ({
     opacity: interpolate(
         translateY.value, 
         [0, SHEET_MAX_HEIGHT - SHEET_MIN_HEIGHT - 50], 
         [1, 0],
         Extrapolation.CLAMP
     )
  }));

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* Background with modern gradient */}
      <LinearGradient
        colors={["#E5E7EB", "#F3F4F6"]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color="#1F2937" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        </View>

        {/* Sticky Note Area - Pushed up slightly */}
        <View style={styles.noteContainer}>
          <View style={[styles.stickyNote, { backgroundColor: selectedColor }]}>

            <TextInput
              style={styles.noteInput}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              textAlignVertical="top"
              placeholder="Write your task details..."
              placeholderTextColor="rgba(0,0,0,0.4)"
            />
            {task.description ? (
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionText}>{task.description}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Bottom Sheet Controls */}
        <GestureDetector gesture={gesture}>
            <Animated.View style={[styles.bottomSheet, sheetStyle]}>
                {/* Handle */}
                <View style={styles.handleContainer}>
                    <View style={styles.handle} />
                </View>

                {/* Visible Action Buttons (Edit / Save) */}
                <View style={styles.actionRow}>
                   <TouchableOpacity
                      style={[styles.actionButton, styles.secondaryButton]}
                      onPress={() =>
                        router.push({
                          pathname: "/focus/edit",
                          params: { id: task.id },
                        })
                      }
                    >
                      <Ionicons name="pencil-outline" size={20} color="#374151" />
                      <Text style={styles.actionText}>Edit Note</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.primaryButton]}
                      onPress={onComplete}
                    >
                      <Ionicons name="checkmark" size={20} color="#FFF" />
                      <Text style={[styles.actionText, { color: '#FFF' }]}>Complete</Text>
                    </TouchableOpacity>
                </View>

                {/* Expanded Content: Settings */}
                <Animated.View style={[styles.expandedContent, contentStyle]}>
                     <View style={styles.divider} />
                     
                     {/* Priority Slider */}
                    <View style={styles.controlSection}>
                      
                        <PrioritySlider
                            value={localPriority}
                            onChange={setLocalPriority}
                            onSlidingComplete={onPriorityChange}
                        />
                    </View>

                    {/* Color Picker */}
                    <View style={styles.controlSection}>
                    <Text style={styles.sectionTitle}>Note Color</Text>
                    <View style={styles.colorRow}>
                        {NOTE_COLORS.map((color) => (
                        <TouchableOpacity
                            key={color.id}
                            onPress={() => {
                                setSelectedColor(color.value);
                                onColorChange(color.value);
                            }}
                            style={[
                            styles.colorCircle,
                            { backgroundColor: color.value },
                            selectedColor === color.value &&
                                styles.colorCircleSelected,
                            ]}
                        />
                        ))}
                    </View>
                    </View>
                </Animated.View>
            </Animated.View>
        </GestureDetector>
        
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.7)",
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginLeft: 4,
  },
  noteContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SHEET_MIN_HEIGHT, // Ensure space for collapsed sheet
    marginTop: 20,
  },
  stickyNote: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 24,
    transform: [{ rotate: "-3deg" }],
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  noteInput: {
    fontSize: 24,
    fontWeight: "600",
    color: "#1F2937",
    lineHeight: 32,
    marginBottom: 12,
  },
  descriptionContainer: {
    flex: 1,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: 12,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 22,
    color: "#4B5563",
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_MAX_HEIGHT,
    backgroundColor: "#FFF",
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  handleContainer: {
    alignItems: 'center',
    paddingBottom: 12,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: '#F3F4F6',
  },
  primaryButton: {
    backgroundColor: '#1F2937',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  expandedContent: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 24,
  },
  controlSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#4B5563",
    marginBottom: 16,
  },
  colorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  colorCircleSelected: {
    transform: [{ scale: 1.2 }],
    borderColor: "#374151",
    borderWidth: 2,
  },
});
