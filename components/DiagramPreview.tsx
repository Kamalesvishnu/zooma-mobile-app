import React from 'react';
import { View } from 'react-native';
import {
  GitBranch,
  Brain,
  Database,
  ArrowLeftRight,
  Layers,
  Layout,
} from 'lucide-react-native';
import { COLORS } from '@/constants/ZoomaColors';

interface DiagramPreviewProps {
  category: string;
  colorScheme?: string;
  width?: number;
  height?: number;
}

function getCategoryColor(colorScheme?: string): string {
  switch (colorScheme) {
    case 'ocean':
      return '#0EA5E9';
    case 'forest':
      return '#22C55E';
    case 'sunset':
      return '#F59E0B';
    default:
      return COLORS.primary;
  }
}

function getCategoryIcon(category: string, color: string) {
  const size = 18;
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

export function DiagramPreview({
  category,
  colorScheme,
  width = 64,
  height = 48,
}: DiagramPreviewProps) {
  const color = getCategoryColor(colorScheme);
  const bgColor = `${color}18`;

  return (
    <View
      style={{
        width,
        height,
        borderRadius: 10,
        backgroundColor: bgColor,
        borderWidth: 1,
        borderColor: `${color}30`,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {getCategoryIcon(category, color)}
    </View>
  );
}
