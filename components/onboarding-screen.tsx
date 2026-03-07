import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Image } from "expo-image";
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
  icon?: any; // IconSymbol mapping
  image?: any; // Custom SVG image
  backgroundColor: string;
  titleColor: string;
  descriptionColor: string;
  iconColor: string;
  iconAccent: string;
  activeDotColor: string;
  inactiveDotColor: string;
  footerTextColor: string;
  topText: boolean; // if true, text on top, icon on bottom
}

const slides: OnboardingSlide[] = [
  {
    key: "focus",
    title: "Stay focused\non what truly\nmatters.",
    description: "Work on one meaningful\ntask at a time.",
    image: require("@/assets/images/focus-svgrepo-com.svg"),
    backgroundColor: "#A78BFA", // Soft Purple
    titleColor: "#000000",
    descriptionColor: "#000000",
    iconColor: "#000000",
    iconAccent: "#000000",
    activeDotColor: "#000000",
    inactiveDotColor: "#FFFFFF",
    footerTextColor: "#000000",
    topText: true,
  },
  {
    key: "organize",
    title: "Organize your\ndaily\nworkflow.",
    description: "Keep your tasks\nstructured and easy\nto follow.",
    icon: "list.bullet",
    backgroundColor: "#FFF0F5", // Lavender Blush / Soft Pink
    titleColor: "#F472B6", // Pink
    descriptionColor: "#000000",
    iconColor: "#000000",
    iconAccent: "#000000",
    activeDotColor: "#F472B6",
    inactiveDotColor: "#000000",
    footerTextColor: "#000000",
    topText: false,
  },
  {
    key: "swipe",
    title: "Swipe your\ntasks like\na card.",
    description: "Effortlessly manage\nyour priorities with\nsimple gestures.",
    image: require("@/assets/images/playing-cards-svgrepo-com.svg"),
    backgroundColor: "#000000", // Black
    titleColor: "#FCD34D", // Yellow
    descriptionColor: "#FFFFFF",
    iconColor: "#FFFFFF",
    iconAccent: "#FFFFFF",
    activeDotColor: "#FCD34D",
    inactiveDotColor: "#FFFFFF",
    footerTextColor: "#FFFFFF",
    topText: true,
  },
  {
    key: "momentum",
    title: "Celebrate\nyour daily\nmomentum.",
    description: "Track priorities, stay\nconsistent, and win the day.",
    icon: "hands.sparkles",
    backgroundColor: "#FCD34D", // Yellow
    titleColor: "#000000",
    descriptionColor: "#000000",
    iconColor: "#000000",
    iconAccent: "#000000",
    activeDotColor: "#000000",
    inactiveDotColor: "#FFFFFF",
    footerTextColor: "#000000",
    topText: true,
  },
];

interface OnboardingScreenProps {
  onFinish: () => void;
}

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef<Animated.FlatList<OnboardingSlide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      listRef.current?.scrollToIndex({ index: currentIndex - 1, animated: true });
    }
  }, [currentIndex]);

  const indicatorDots = useMemo(
    () =>
      slides.map((_, index) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 12, 8],
          extrapolate: "clamp",
        });

        const activeDotColor = slides[currentIndex].activeDotColor;
        const inactiveDotColor = slides[currentIndex].inactiveDotColor;

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                backgroundColor: index === currentIndex ? activeDotColor : inactiveDotColor,
                opacity: index === currentIndex ? 1 : 0.4,
              },
            ]}
          />
        );
      }),
    [scrollX, currentIndex]
  );

  const currentFooterTextColor = slides[currentIndex].footerTextColor;

  return (
    <View style={{ flex: 1 }}>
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
            <View style={[styles.slide, { width, backgroundColor: item.backgroundColor }]}>
              {item.topText ? (
                <>
                  <Animated.View style={[styles.textContainer, styles.topContent, { opacity, transform: [{ translateY }] }]}>
                    <ThemedText style={[styles.slideTitle, { color: item.titleColor }]}>
                      {item.title}
                    </ThemedText>
                    <ThemedText style={[styles.slideDescription, { color: item.descriptionColor }]}>
                      {item.description}
                    </ThemedText>
                  </Animated.View>
                  <Animated.View
                    style={[
                      styles.iconWrapper,
                      styles.bottomContent,
                      {
                        transform: [{ scale }, { translateY }],
                        opacity,
                      },
                    ]}
                  >
                    {item.image ? (
                        <Image source={item.image} style={{ width: 150, height: 150 }} tintColor={item.iconColor} contentFit="contain" />
                    ) : (
                        <IconSymbol name={item.icon} size={150} color={item.iconColor} />
                    )}
                  </Animated.View>
                </>
              ) : (
                <>
                  <Animated.View
                    style={[
                      styles.iconWrapper,
                      styles.topContent,
                      {
                        transform: [{ scale }, { translateY }],
                        opacity,
                      },
                    ]}
                  >
                    {item.image ? (
                        <Image source={item.image} style={{ width: 150, height: 150 }} tintColor={item.iconColor} contentFit="contain" />
                    ) : (
                        <IconSymbol name={item.icon} size={150} color={item.iconColor} />
                    )}
                  </Animated.View>
                  <Animated.View style={[styles.textContainer, styles.bottomContent, { opacity, transform: [{ translateY }] }]}>
                    <ThemedText style={[styles.slideTitle, { color: item.titleColor }]}>
                      {item.title}
                    </ThemedText>
                    <ThemedText style={[styles.slideDescription, { color: item.descriptionColor }]}>
                      {item.description}
                    </ThemedText>
                  </Animated.View>
                </>
              )}
            </View>
          );
        }}
      />

      {/* Absolute footer overlay */}
      <View style={styles.footerContainer}>
        <View style={styles.footer}>
          
          <TouchableOpacity 
            style={styles.navButton} 
            onPress={currentIndex === 0 ? onFinish : handlePrev}
          >
            {currentIndex === 0 ? (
              <ThemedText style={[styles.navText, { color: currentFooterTextColor }]}>
                SKIP
              </ThemedText>
            ) : (
              <IconSymbol name="chevron.left" size={28} color={currentFooterTextColor} />
            )}
          </TouchableOpacity>

          <View style={styles.dots}>{indicatorDots}</View>

          <TouchableOpacity 
            style={[styles.navButton, { alignItems: 'flex-end' }]} 
            onPress={handleNext}
          >
            {currentIndex === slides.length - 1 ? (
              <ThemedText style={[styles.navText, { color: currentFooterTextColor }]}>
                FINISH
              </ThemedText>
            ) : (
              <IconSymbol name="chevron.right" size={28} color={currentFooterTextColor} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  slide: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 100, // Space for footer
  },
  textContainer: {
    width: "100%",
  },
  topContent: {
    flex: 1,
    justifyContent: "center",
  },
  bottomContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconWrapper: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  slideTitle: {
    marginBottom: 20,
    fontSize: 44,
    lineHeight: 48,
    fontWeight: "900", // Extra bold
  },
  slideDescription: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "400",
    fontStyle: "italic",
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 48, // Safe area space
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  navButton: {
    width: 80,
    height: 40,
    justifyContent: 'center',
  },
  navText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },
});
