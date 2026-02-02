import { Glass, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, StyleSheet, View, ViewProps } from 'react-native';

interface GlassViewProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default' | 'prominent' | 'systemThinMaterial' | 'systemMaterial' | 'systemThickMaterial' | 'systemChromeMaterial' | 'systemUltraThinMaterial' | 'regular' | 'extraLight';
}

export function GlassView({ style, intensity = Glass.intensity, tint, ...props }: GlassViewProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'dark'; // Default to dark for this aesthetic
  const defaultTint = theme === 'dark' ? 'dark' : 'light';

  // "Fun" mode: Neobrutalist / Doodle aesthetic
  if (theme === 'fun') {
    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: Colors.fun.card,
                    borderColor: Colors.fun.border,
                    borderWidth: 2,
                    borderRadius: 16, // Ensure radius matches typical card usage
                    // Hard shadow
                    shadowColor: '#000',
                    shadowOffset: { width: 4, height: 4 },
                    shadowOpacity: 1,
                    shadowRadius: 0,
                    elevation: 4,
                },
                style
            ]}
            {...props}
        />
    );
  }

  if (Platform.OS === 'android') {
    // Android BlurView support is limited/different, often requires specific setup or just fallback
    // For this aesthetic, we can use a semi-transparent background
    return (
      <View
        style={[
            styles.androidFallback,
            { 
                backgroundColor: theme === 'dark' ? 'rgba(30, 30, 35, 0.85)' : 'rgba(255, 255, 255, 0.85)',
                borderColor: Glass.border.color 
            },
            style
        ]}
        {...props}
      />
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint={tint || defaultTint}
      style={[
        styles.container,
        { borderColor: Glass.border.color },
        style
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    // Note: Border radius must be handled by the parent style passed in or explicit container style
  },
  androidFallback: {
    borderWidth: 1,
  }
});
