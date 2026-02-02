import Slider from "@react-native-community/slider";
import React from "react";
import { StyleSheet, Text, View, Platform, useColorScheme } from "react-native";
import { ThemedText } from "./themed-text";
import { Colors } from "@/constants/theme";

interface PrioritySliderProps {
  value: number;
  onChange: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
}

export function PrioritySlider({
  value,
  onChange,
  onSlidingComplete,
}: PrioritySliderProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === "dark" ? "dark" : "light"];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.label}>Priority</ThemedText>
        <View style={[styles.valueBadge, { backgroundColor: colors.primary + '15' }]}>
            <ThemedText style={[styles.value, { color: 'black'}]}>{value}</ThemedText>
        </View>
      </View>
      
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={100}
        step={1}
        value={value}
        onValueChange={onChange}
        onSlidingComplete={onSlidingComplete}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.primary}
      />
      <View style={styles.labels}>
        <ThemedText style={styles.sideLabel}>Low</ThemedText>
        <ThemedText style={styles.sideLabel}>High</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    opacity: 0.8,
    color: 'black',
  },
  valueBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  value: {
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  slider: {
    width: "100%",
    height: 40,
    ...Platform.select({
        ios: {
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        android: {
            elevation: 2,
        }
    })
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 0,
    marginTop: 4,
  },
  sideLabel: {
    fontSize: 12,
    opacity: 0.5,
  },
});
