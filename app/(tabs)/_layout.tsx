import React from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import FloatingTabBar from '@/components/FloatingTabBar';
import { Home, Clock } from 'lucide-react-native';
import { COLORS } from '@/constants/ZoomaColors';

export default function TabLayout() {
  const tabs = [
    {
      name: '(home)',
      route: '/(tabs)/(home)' as const,
      icon: 'home' as const,
      label: 'Home',
    },
    {
      name: 'history',
      route: '/(tabs)/history' as const,
      icon: 'history' as const,
      label: 'History',
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Tabs
        screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}
      >
        <Tabs.Screen name="(home)" />
        <Tabs.Screen name="history" />
      </Tabs>
      <FloatingTabBar tabs={tabs} containerWidth={200} />
    </View>
  );
}
