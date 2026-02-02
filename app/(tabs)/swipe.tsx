
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { GlassView } from '@/components/ui/glass-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/lib/auth';
import { completeTask, getActiveTasks, Task } from '@/lib/tasks';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

export default function SwipeScreen() {
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const isFunMode = colorScheme === 'fun';
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadTasks = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getActiveTasks(user.id);
      setTasks(data);
      setCurrentIndex(0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [user])
  );

  const handleComplete = async (task: Task) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      await completeTask(task.id);
      // Remove from list locally
      // setTasks(prev => prev.filter(t => t.id !== task.id));
      // Actually, standard swipe behavior is just moving to next card, 
      // but if we recomplete, we should probably remove it.
      // For now, let's just proceed to next card.
    } catch (error) {
        Alert.alert('Error', 'Failed to complete task');
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Maybe move to end? For now just go to next.
  };

  const onSwipeMapped = (direction: 'left' | 'right') => {
    if (currentIndex >= tasks.length) return;
    
    const task = tasks[currentIndex];
    
    if (direction === 'right') {
        handleComplete(task);
    } else {
        handleSkip();
    }
    
    setCurrentIndex(prev => prev + 1);
    translateX.value = 0;
    translateY.value = 0;
    rotate.value = 0;
  };

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  const pan = Gesture.Pan()
    .onChange((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.5; // Reduce vertical movement
      rotate.value = interpolate(
        event.translationX,
        [-SCREEN_WIDTH, SCREEN_WIDTH],
        [-15, 15],
        Extrapolation.CLAMP
      );
    })
    .onEnd((event) => {
        if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
            const direction = event.translationX > 0 ? 'right' : 'left';
            translateX.value = withSpring(
                direction === 'right' ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5,
                {},
                (finished) => {
                    if (finished) {
                        runOnJS(onSwipeMapped)(direction);
                    }
                }
            );
        } else {
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
            rotate.value = withSpring(0);
        }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` }
    ]
  }));

  const nextCardStyle = useAnimatedStyle(() => {
    const scale = interpolate(
        Math.abs(translateX.value),
        [0, SCREEN_WIDTH],
        [0.9, 1],
        Extrapolation.CLAMP
    );
    const opacity = interpolate(
        Math.abs(translateX.value),
        [0, SCREEN_WIDTH],
        [0.6, 1],
        Extrapolation.CLAMP
    );
    return {
        transform: [{ scale }],
        opacity
    };
  });

  const overlayRightStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
        translateX.value,
        [0, SWIPE_THRESHOLD],
        [0, 1],
        Extrapolation.CLAMP
    )
  }));

  const overlayLeftStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
        translateX.value,
        [-SWIPE_THRESHOLD, 0],
        [1, 0],
        Extrapolation.CLAMP
    )
  }));

  if (loading) {
      return (
          <View style={styles.center}>
              <ActivityIndicator size="large" color="#FFF" />
          </View>
      );
  }

  const currentTask = tasks[currentIndex];
  const nextTask = tasks[currentIndex + 1];

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.headerSpacer} />
      <View style={styles.header}>
        <ThemedText type="title" style={styles.pageTitle}>Review</ThemedText>
      </View>

      <View style={styles.cardContainer}>
        {currentIndex >= tasks.length ? (
            <View style={styles.emptyState}>
                <IconSymbol name="checkmark.circle.fill" size={64} color="#10B981" />
                <ThemedText style={styles.emptyText}>All caught up!</ThemedText>
                <TouchableOpacity onPress={loadTasks} style={styles.refreshButton}>
                    <ThemedText>Refresh</ThemedText>
                </TouchableOpacity>
            </View>
        ) : (
            <>
                {/* Background/Next Card */}
                {nextTask && (
                    <Animated.View style={[styles.cardWrapper, styles.nextCard, nextCardStyle]}>
                         <Card item={nextTask} />
                    </Animated.View>
                )}

                {/* Active Card */}
                <GestureDetector gesture={pan}>
                    <Animated.View style={[styles.cardWrapper, cardStyle]}>
                        <Card item={currentTask} />
                        
                        {/* Overlays */}
                        <Animated.View style={[styles.overlay, styles.overlayRight, overlayRightStyle]}>
                            <ThemedText style={styles.overlayText}>DONE</ThemedText>
                        </Animated.View>
                        <Animated.View style={[styles.overlay, styles.overlayLeft, overlayLeftStyle]}>
                            <ThemedText style={[styles.overlayText, styles.overlayTextSkip]}>SKIP</ThemedText>
                        </Animated.View>
                    </Animated.View>
                </GestureDetector>
            </>
        )}
      </View>

      <View style={styles.footer}>
          {currentIndex < tasks.length && (
            <>
                <TouchableOpacity 
                    style={[
                        styles.actionButton, 
                        styles.skipButton,
                        isFunMode && {
                            backgroundColor: Colors.fun.backgroundSecondary, // White/Pink
                            borderColor: Colors.fun.border,
                            borderWidth: 2,
                            shadowColor: '#000',
                            shadowOffset: { width: 4, height: 4 },
                            shadowOpacity: 1,
                            shadowRadius: 0,
                            elevation: 5,
                        }
                    ]} 
                    onPress={() => {
                        translateX.value = withSpring(
                            -SCREEN_WIDTH * 1.5,
                            {},
                            (finished) => {
                                if (finished) {
                                    runOnJS(onSwipeMapped)('left');
                                }
                            }
                        );
                    }}
                >
                    <IconSymbol name="xmark" size={24} color={isFunMode ? "#000" : "#FFF"} />
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[
                        styles.actionButton, 
                        styles.completeButton,
                        isFunMode && {
                            backgroundColor: Colors.fun.secondary, // Yellow
                            borderColor: Colors.fun.border,
                            borderWidth: 2,
                            shadowColor: '#000',
                            shadowOffset: { width: 4, height: 4 },
                            shadowOpacity: 1,
                            shadowRadius: 0,
                            elevation: 5,
                        }
                    ]}
                    onPress={() => {
                        translateX.value = withSpring(
                            SCREEN_WIDTH * 1.5,
                            {},
                            (finished) => {
                                if (finished) {
                                    runOnJS(onSwipeMapped)('right');
                                }
                            }
                        );
                    }}
                >
                    <IconSymbol name="checkmark" size={24} color={isFunMode ? "#000" : "#FFF"} />
                </TouchableOpacity>
            </>
          )}
      </View>
    </GestureHandlerRootView>
  );
}

function Card({ item }: { item: Task }) {
    return (
        <GlassView style={styles.card} intensity={40}>
            <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'transparent']}
                style={StyleSheet.absoluteFill}
            />
            <View style={styles.cardContent}>
                <View style={styles.priorityBadge}>
                    <ThemedText style={styles.priorityText}>
                        Priority {item.user_priority ?? item.ai_priority ?? '-'}
                    </ThemedText>
                </View>
                
                <ThemedText style={styles.taskTitle}>{item.title}</ThemedText>
                
                {item.description && (
                    <ThemedText style={styles.taskDescription} numberOfLines={8}>
                        {item.description}
                    </ThemedText>
                )}

               
            </View>
        </GlassView>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSpacer: {
    height: 60,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 34,
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_HEIGHT * 0.55,
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  nextCard: {
    zIndex: 0,
  },
  card: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardContent: {
    padding: 30,
    flex: 1,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: 'bold',
    opacity: 0.9,
  },
  taskTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
    marginBottom: 16,
  },
  taskDescription: {
    fontSize: 18,
    opacity: 0.7,
    lineHeight: 28,
  },
  cardFooter: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 14,
    opacity: 0.6,
  },
  footer: {
    height: 120,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingBottom: 20,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  skipButton: {
    backgroundColor: '#374151',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  completeButton: {
    backgroundColor: '#10B981',
  },
  overlay: {
    position: 'absolute',
    top: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 4,
    borderRadius: 12,
    transform: [{ rotate: '-15deg' }],
  },
  overlayRight: {
    left: 40,
    borderColor: '#10B981',
  },
  overlayLeft: {
    right: 40,
    borderColor: '#EF4444',
    transform: [{ rotate: '15deg' }],
  },
  overlayText: {
    fontSize: 32,
    lineHeight: 36, // Add line height to prevent clipping
    fontWeight: 'bold',
    color: '#10B981',
    textTransform: 'uppercase',
  },
  overlayTextSkip: {
    color: '#EF4444',
  },
  emptyState: {
    alignItems: 'center',
    gap: 20,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 10,
  }
});
