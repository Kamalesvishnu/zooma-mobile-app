import React from 'react';
import { View, Text } from 'react-native';
import {
  GitBranch,
  Brain,
  Database,
  ArrowLeftRight,
  Layers,
  Layout,
} from 'lucide-react-native';
import { COLORS } from '@/constants/ZoomaColors';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md';
}

function getCategoryIcon(category: string, size: number, color: string) {
  switch (category) {
    case 'Flowchart':
      return <GitBranch size={size} color={color} />;
    case 'Mind Map':
      return <Brain size={size} color={color} />;
    case 'ER Diagram':
      return <Database size={size} color={color} />;
    case 'Sequence':
      return <ArrowLeftRight size={size} color={color} />;
    case 'Architecture':
      return <Layers size={size} color={color} />;
    case 'Wireframe':
      return <Layout size={size} color={color} />;
    default:
      return <GitBranch size={size} color={color} />;
  }
}

export function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const isSmall = size === 'sm';
  const iconSize = isSmall ? 12 : 14;
  const fontSize = isSmall ? 11 : 13;
  const paddingH = isSmall ? 8 : 10;
  const paddingV = isSmall ? 3 : 5;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.accentMuted,
        borderRadius: 8,
        paddingHorizontal: paddingH,
        paddingVertical: paddingV,
        alignSelf: 'flex-start',
      }}
    >
      {getCategoryIcon(category, iconSize, COLORS.accent)}
      <Text
        style={{
          fontSize,
          fontFamily: 'SpaceGrotesk_600SemiBold',
          color: COLORS.accent,
          letterSpacing: 0.2,
        }}
      >
        {category}
      </Text>
    </View>
  );
}
