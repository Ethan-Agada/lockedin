import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: colorScheme === 'fun' ? Colors.fun.tabIconSelected : Colors.dark.tabIconSelected,
        tabBarInactiveTintColor: colorScheme === 'fun' ? Colors.fun.tabIconDefault : Colors.dark.tabIconDefault,
        tabBarStyle: Platform.select({
          default: {
             backgroundColor: colorScheme === 'fun' ? Colors.fun.backgroundSecondary : Colors.dark.backgroundSecondary,
             borderTopWidth: colorScheme === 'fun' ? 2 : 0,
             borderTopColor: colorScheme === 'fun' ? Colors.fun.border : undefined,
             height: 85, 
             paddingTop: 20, 
             paddingBottom: 10,
             // Neobrutalist shadow for fun mode
             ...(colorScheme === 'fun' ? {
                 shadowColor: '#000',
                 shadowOffset: { width: 0, height: -4 },
                 shadowOpacity: 1,
                 shadowRadius: 0,
                 elevation: 10,
             } : {})
          },
        }),
        tabBarItemStyle: {
            justifyContent: 'center',
            alignItems: 'center',
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Tasks",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="swipe"
        options={{
          title: "Review",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="rectangle.stack.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
