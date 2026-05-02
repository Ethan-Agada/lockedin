import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    LayoutAnimation,
    Platform,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    UIManager,
    View
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

import { AIAssistModal } from '@/components/ai-assist-modal';
// Actually, TaskItem likely has internal styling. We should probably inline the list item redesign here or update TaskItem separately.
// For now, let's keep TaskItem but wrap it or assume we will update it. 
// Wait, to do this properly, I should probably update TaskItem to be "Glass" compatible or replace it here. 
// Let's rewrite the renderItem to be custom Glass items for this screen.

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { GlassView } from '@/components/ui/glass-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/lib/auth';
import { Task } from '@/lib/supabase';
import { createTask, completeTask, getActiveTasks } from '@/lib/tasks';
import { scheduleTaskNotification, scheduleImmediateNotification } from '@/lib/notifications';

export default function TasksScreen() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const primaryTask = useMemo(() => {
    if (!tasks.length) return null;
    const sorted = [...tasks].sort((a, b) => {
      const pa = (a.user_priority ?? a.ai_priority ?? 0) as number;
      const pb = (b.user_priority ?? b.ai_priority ?? 0) as number;
      if (pa !== pb) return pb - pa;
      const da = a.due_at ? new Date(a.due_at).getTime() : Number.POSITIVE_INFINITY;
      const db = b.due_at ? new Date(b.due_at).getTime() : Number.POSITIVE_INFINITY;
      return da - db;
    });
    return sorted[0];
  }, [tasks]);

  const otherTasks = useMemo(
    () => (primaryTask ? tasks.filter((t) => t.id !== primaryTask.id) : tasks),
    [primaryTask, tasks]
  );

  const loadTasks = async (options?: { showLoading?: boolean }) => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }
    if (options?.showLoading) {
      setLoading(true);
    }
    try {
      const data = await getActiveTasks(user.id);
      setTasks(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load tasks');
    } finally {
      if (options?.showLoading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadTasks({ showLoading: true });
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [user])
  );

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const task = await createTask({ 
        title: newTaskTitle.trim(),
        due_at: newTaskDueDate?.toISOString(),
      });
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setTasks([task, ...tasks]);
      
      // Schedule notification if due date is set
      if (newTaskDueDate) {
        try {
          const notificationId = await scheduleTaskNotification(
            task.id,
            task.title,
            newTaskDueDate
          );
          
          console.log('Notification scheduled:', notificationId);
          
          if (notificationId) {
            // Show immediate confirmation
            await scheduleImmediateNotification(
              '✅ Task Created',
              `Reminder set for "${task.title}"`
            );
            console.log('Immediate notification sent');
          } else {
            // Due date might be too soon (less than 1 hour away)
            Alert.alert(
              'Task Created',
              'Due date is less than 1 hour away, so no reminder was scheduled.'
            );
          }
        } catch (notifError) {
          console.error('Notification error:', notifError);
          // Task was still created successfully, just notify user
          Alert.alert(
            'Task Created',
            'Task was created but notification could not be scheduled. Make sure notifications are enabled in your device settings.'
          );
        }
      }
      
      setNewTaskTitle('');
      setNewTaskDueDate(undefined);
      setShowCreate(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create task');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleComplete = async (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await completeTask(task.id);
      await refreshProfile();
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setTasks(tasks.filter((t) => t.id !== task.id));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete task');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleAIAssist = (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTask(task);
    setAiModalVisible(true);
  };

  const handleAIUpdate = (updatedTask: Task) => {
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <GlassView style={styles.taskCard} intensity={20}>
      <TouchableOpacity 
        style={styles.taskContent}
        onPress={() => router.push(`/focus/${item.id}`)}
      >
        <View style={styles.taskHeader}>
             <ThemedText style={styles.taskTitle} numberOfLines={1}>{item.title}</ThemedText>
             <TouchableOpacity onPress={() => handleComplete(item)} style={styles.checkButton}>
                <IconSymbol name="circle" size={24} color={isFunMode ? '#000' : 'rgba(255,255,255,0.4)'} />
             </TouchableOpacity>
        </View>
        <View style={styles.taskFooter}>
            
             <View style={styles.priorityBadge}>
                <ThemedText style={styles.priorityText}>P{item.user_priority ?? item.ai_priority ?? '-'}</ThemedText>
             </View>
              {item.color && (
                <View style={[styles.colorTag, { backgroundColor: item.color }]} />
             )}
             
        </View>
      </TouchableOpacity>
    </GlassView>
  );

  const colorScheme = useColorScheme();
  const isFunMode = colorScheme === 'fun';

  return (
    <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
    >
      <View style={styles.headerSpacer} />
      <View style={styles.header}>
        <ThemedText type="title" style={styles.pageTitle}>Tasks</ThemedText>
        
        <View style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center' }]} pointerEvents="none">
          <ThemedText style={{ 
            fontSize: 28, 
            fontWeight: '900', 
            color: '#FF9500',
            lineHeight: 36,
            includeFontPadding: false,
            textAlignVertical: 'center'
          }}>
            🔥 {profile?.current_streak || 0}
          </ThemedText>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            isFunMode && {
                backgroundColor: Colors.fun.secondary, // Yellow
                borderWidth: 2,
                borderColor: Colors.fun.border,
                shadowColor: '#000',
                shadowOffset: { width: 4, height: 4 },
                shadowOpacity: 1,
                shadowRadius: 0,
                elevation: 0, // Handled by shadow props for visual
            }
          ]}
          onPress={() => setShowCreate(!showCreate)}
        >
          {isFunMode ? (
             <View style={[styles.addButtonGradient, { backgroundColor: 'transparent' }]}>
                <IconSymbol name="plus" size={24} color="#000" />
             </View>
          ) : (
            <LinearGradient
                colors={['#8B5CF6', '#EC4899']}
                style={styles.addButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <IconSymbol name="plus" size={24} color="#FFF" />
            </LinearGradient>
          )}
        </TouchableOpacity>
      </View>

      {showCreate && (
        <GlassView 
            style={[
                styles.createContainer,
                isFunMode && {
                    backgroundColor: '#FFF',
                    borderWidth: 2,
                    borderColor: '#000',
                    shadowColor: '#000',
                    shadowOffset: { width: 4, height: 4 },
                    shadowOpacity: 1,
                    shadowRadius: 0,
                    elevation: 5,
                }
            ]} 
            intensity={40}
        >
          <TextInput
            style={[
                styles.createInput,
                isFunMode && { color: '#000' }
            ]}
            placeholder="What needs to be done?"
            placeholderTextColor={isFunMode ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.5)"}
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            autoFocus
            onSubmitEditing={handleCreateTask}
            returnKeyType="done"
          />
          
          {/* Due Date Button */}
          <View style={styles.dateButtonContainer}>
            <TouchableOpacity 
              style={[
                styles.dateButton,
                isFunMode && {
                  backgroundColor: '#FFF',
                  borderColor: '#000',
                  borderWidth: 1,
                }
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <IconSymbol 
                name="calendar" 
                size={16} 
                color={isFunMode ? "#000" : "#A78BFA"} 
              />
              <ThemedText style={[
                styles.dateButtonText,
                isFunMode && { color: '#000' }
              ]}>
                {newTaskDueDate 
                  ? newTaskDueDate.toLocaleDateString() 
                  : 'Add due date'
                }
              </ThemedText>
            </TouchableOpacity>
            
            {newTaskDueDate && (
              <TouchableOpacity 
                style={styles.clearDateButton}
                onPress={() => setNewTaskDueDate(undefined)}
              >
                <IconSymbol name="xmark.circle.fill" size={20} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>

          {/* Date Picker */}
          {showDatePicker && (
            <View style={styles.datePickerContainer}>
              <DateTimePicker
                value={newTaskDueDate || new Date()}
                mode="datetime"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                textColor={Platform.OS === 'ios' ? '#000000' : undefined}
                themeVariant="light"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setNewTaskDueDate(selectedDate);
                  }
                }}
                minimumDate={new Date()}
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  style={styles.doneButton}
                  onPress={() => setShowDatePicker(false)}
                >
                  <ThemedText style={styles.doneButtonText}>Done</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          )}
        </GlassView>
      )}

      <FlatList
        data={otherTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          primaryTask ? (
            <GlassView 
                style={[
                    styles.heroCard, 
                    isFunMode && { backgroundColor: Colors.fun.primary }
                ]} 
                intensity={50}
            >
                 {!isFunMode && (
                     <LinearGradient
                        colors={['rgba(139, 92, 246, 0.3)', 'transparent']}
                        style={StyleSheet.absoluteFill} 
                     />
                 )}
                 <View style={styles.heroContent}>
                    <View style={styles.heroTop}>
                        <View style={styles.liveBadge}>
                            <ThemedText style={styles.liveText}>NEXT UP</ThemedText>
                        </View>
                        <ThemedText style={styles.heroPriority}>Priority {primaryTask.user_priority ?? primaryTask.ai_priority}</ThemedText>
                    </View>
                    <ThemedText type="subtitle" style={styles.heroTitle}>{primaryTask.title}</ThemedText>
                    
                    <TouchableOpacity 
                        style={[
                            styles.heroButton,
                            isFunMode && {
                                borderRadius: 12,
                                borderWidth: 2,
                                borderColor: '#000',
                                shadowColor: '#000',
                                shadowOffset: { width: 2, height: 2 },
                                shadowOpacity: 1,
                                shadowRadius: 0,
                                elevation: 0
                            }
                        ]}
                        onPress={() => router.push(`/focus/${primaryTask.id}`)}
                    >
                        <ThemedText style={styles.heroButtonText}>Start Session</ThemedText>
                        <IconSymbol name="arrow.right" size={16} color="#000" />
                    </TouchableOpacity>
                 </View>
            </GlassView>
          ) : null
        }
        renderItem={renderTaskItem}
        ListEmptyComponent={
            !loading ? (
                <View style={styles.emptyState}>
                    <ThemedText style={styles.emptyText}>No tasks yet</ThemedText>
                    <ThemedText style={styles.emptySub}>Add one to get started</ThemedText>
                </View>
            ) : null
        }
      />

      {selectedTask && (
        <AIAssistModal
          visible={aiModalVisible}
          onClose={() => {
            setAiModalVisible(false);
            setSelectedTask(null);
          }}
          task={selectedTask}
          onUpdate={handleAIUpdate}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSpacer: {
    height: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 34,
  },
  addButton: {
    shadowColor: "#EC4899",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  createInput: {
    color: '#FFF',
    fontSize: 16,
    padding: 16,
    height: 50,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 16,
  },
  heroCard: {
    borderRadius: 24,
    marginBottom: 24,
    overflow: 'hidden',
    minHeight: 180,
  },
  heroContent: {
    padding: 24,
    justifyContent: 'space-between',
    minHeight: 180,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  liveBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  heroPriority: {
    fontSize: 12,
    opacity: 0.7,
  },
  heroTitle: {
    fontSize: 24,
    marginBottom: 20,
    lineHeight: 30,
  },
  heroButton: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  heroButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  taskCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  taskContent: {
    padding: 16,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 10,
  },
  checkButton: {
    padding: 4,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priorityBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 12,
    opacity: 0.8,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiButtonText: {
    fontSize: 12,
    color: '#A78BFA',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 40,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptySub: {
    fontSize: 14,
  },
  colorTag: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  dateButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
  },
  dateButtonText: {
    fontSize: 14,
    color: '#A78BFA',
  },
  clearDateButton: {
    padding: 4,
  },
  datePickerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  doneButton: {
    backgroundColor: '#A78BFA',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
