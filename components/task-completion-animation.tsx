import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";
import { ThemedText } from "./themed-text";

interface TaskCompletionAnimationProps {
  taskTitle: string;
  onComplete: () => void;
}

export function TaskCompletionAnimation({
  taskTitle,
  onComplete,
}: TaskCompletionAnimationProps) {
  const slashOpacity = useRef(new Animated.Value(0)).current;
  const slashScale = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(slashOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slashScale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(500),
      Animated.spring(checkmarkScale, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(onComplete, 300);
    });
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.slashContainer,
          {
            opacity: slashOpacity,
            transform: [{ scale: slashScale }],
          },
        ]}
      >
        <View style={styles.slashLine} />
      </Animated.View>
      <View style={styles.checkmarkContainer}>
        <View style={styles.checkmarkCircle}>
          <Animated.Text
            style={[
              styles.checkmark,
              {
                transform: [{ scale: checkmarkScale }],
              },
            ]}
          >
            ✓
          </Animated.Text>
        </View>
      </View>
      <ThemedText style={styles.taskTitle}>{taskTitle}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
  },
  slashContainer: {
    position: "absolute",
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  slashLine: {
    width: 8,
    height:
      Math.sqrt(
        Dimensions.get("window").width ** 2 +
          Dimensions.get("window").height ** 2
      ) + 40,
    backgroundColor: "#EF4444",
    transform: [{ rotate: "45deg" }],
    shadowColor: "#EF4444",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  checkmarkContainer: {
    marginTop: 0,
    zIndex: 2,
  },
  checkmarkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#10B981",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  checkmark: {
    fontSize: 72,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  taskTitle: {
    marginTop: 28,
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
    maxWidth: 280,
  },
});
