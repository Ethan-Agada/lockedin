import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useThemeColor } from "@/hooks/use-theme-color";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

interface OnboardingSlide {
  key: string;
  title: string;
  description: string;
  icon: string;
  accent: string;
  highlight: string;
}

const slides: OnboardingSlide[] = [
  {
    key: "focus",
    title: "Stay Locked In",
    description:
      "Work on one meaningful task at a time with a calm, focused workspace designed for deep work.",
    icon: "target",
    accent: "#8B5CF6", // Violet
    highlight: "#DDD6FE",
  },
  {
    key: "plan",
    title: "AI-crafted Plans",
    description:
      "Tap AI Assist to turn messy ideas into clear, prioritized action steps in seconds.",
    icon: "sparkles",
    accent: "#EC4899", // Pink
    highlight: "#FCE7F3",
  },
  {
    key: "progress",
    title: "Celebrate Momentum",
    description:
      "Track priorities, stay consistent, and mark tasks complete with delightful haptics.",
    icon: "hands.sparkles",
    accent: "#10B981", // Emerald
    highlight: "#D1FAE5",
  },
];

interface OnboardingScreenProps {
  onFinish: () => void;
}

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const colorScheme = useColorScheme();
  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef<Animated.FlatList<OnboardingSlide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeColors = Colors[colorScheme ?? "light"];
  const backgroundColor = useThemeColor({}, "background");
  const primaryColor = useThemeColor({}, "primary");
  const borderColor = useThemeColor({}, "border");

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
      setCurrentIndex(nextIndex);
    },
    []
  );

  const handleNext = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      onFinish();
    }
  }, [currentIndex, onFinish]);

  const indicatorDots = useMemo(
    () =>
      slides.map((_, index) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 32, 8],
          extrapolate: "clamp",
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: "clamp",
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
                backgroundColor: primaryColor,
              },
            ]}
          />
        );
      }),
    [primaryColor, scrollX]
  );

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <LinearGradient
        colors={[
          backgroundColor,
          backgroundColor,
          primaryColor + "15", // 15% opacity
        ]}
        style={styles.background}
      />
      
      <Animated.FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        style={styles.list}
        keyExtractor={(item) => item.key}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item, index }) => {
          const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: "clamp",
          });
          const translateY = scrollX.interpolate({
            inputRange,
            outputRange: [40, 0, 40],
            extrapolate: "clamp",
          });
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0, 1, 0],
            extrapolate: "clamp",
          });

          return (
            <View style={[styles.slide, { width }]}>
              <Animated.View
                style={[
                  styles.iconWrapper,
                  {
                    backgroundColor: item.highlight,
                    transform: [{ scale }, { translateY }],
                    opacity,
                  },
                ]}
              >
                <IconSymbol name={item.icon} size={80} color={item.accent} />
              </Animated.View>
              <View style={{ height: 20 }} />
              <Animated.View style={{ opacity, transform: [{ translateY }] }}>
                <ThemedText type="display" style={styles.slideTitle}>
                  {item.title}
                </ThemedText>
                <ThemedText type="subtitle" style={styles.slideDescription}>
                  {item.description}
                </ThemedText>
              </Animated.View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>{indicatorDots}</View>
        <View style={styles.footerActions}>
          <TouchableOpacity 
            style={[styles.secondaryButton, { borderColor }]} 
            onPress={onFinish}
          >
            <ThemedText style={{ color: Colors[colorScheme ?? 'light'].icon, fontWeight: "600" }}>
              Skip
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: primaryColor }]}
            onPress={handleNext}
            activeOpacity={0.9}
          >
            <ThemedText style={styles.primaryButtonText}>
              {currentIndex === slides.length - 1 ? "Get Started" : "Next"}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  list: {
    flex: 1,
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconWrapper: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 10,
  },
  slideTitle: {
    textAlign: "center",
    marginBottom: 16,
    width: "100%",
    fontSize: 36,
    lineHeight: 44,
  },
  slideDescription: {
    textAlign: "center",
    opacity: 0.7,
    fontWeight: "400",
  },
  footer: {
    width: "100%",
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginBottom: 32,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footerActions: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});


