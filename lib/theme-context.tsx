import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme as useNativeColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'fun';

interface ThemeContextType {
  theme: ThemeMode;
  isFunMode: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleFunMode: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useNativeColorScheme();
  // Default to 'fun' initially instead of system scheme
  const [theme, setThemeState] = useState<ThemeMode>('fun');

  useEffect(() => {
    // Load persisted theme
    AsyncStorage.getItem('user_theme').then((savedTheme) => {
      if (savedTheme === 'fun' || savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      } else {
        // If no theme is saved, ensure we default to 'fun' (though initial state handles this, 
        // this handles cases where it might have been cleared or invalid)
        setThemeState('fun');
      }
    });
  }, []);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    AsyncStorage.setItem('user_theme', newTheme);
  };

  const toggleFunMode = (enabled: boolean) => {
    if (enabled) {
      setTheme('fun');
    } else {
      // Revert to system or default
      const revertTheme = systemScheme ?? 'light';
      setTheme(revertTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      isFunMode: theme === 'fun',
      setTheme,
      toggleFunMode
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Export a custom hook to read from the context
export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useAppTheme must be used within a AppThemeProvider');
  }
  return context;
}
