import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
} from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { COLORS } from '@/constants/ZoomaColors';

const COLOR_THEMES = [
  { id: 'default', label: 'Default', color: COLORS.primary },
  { id: 'ocean', label: 'Ocean', color: '#0EA5E9' },
  { id: 'forest', label: 'Forest', color: '#22C55E' },
  { id: 'sunset', label: 'Sunset', color: '#F59E0B' },
];

const LAYOUTS = ['Vertical', 'Horizontal', 'Radial'];
const FONT_SIZES = ['Small', 'Medium', 'Large'];

export default function EditPanelScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; title?: string }>();

  const [selectedTheme, setSelectedTheme] = useState('default');
  const [selectedLayout, setSelectedLayout] = useState('Vertical');
  const [fontSize, setFontSize] = useState('Medium');
  const [showLabels, setShowLabels] = useState(true);
  const [curvedLines, setCurvedLines] = useState(false);

  const handleClose = () => {
    console.log('[EditPanel] Close button pressed');
    router.back();
  };

  const handleTheme = (id: string) => {
    console.log('[EditPanel] Color theme selected:', id);
    setSelectedTheme(id);
  };

  const handleLayout = (layout: string) => {
    console.log('[EditPanel] Layout selected:', layout);
    setSelectedLayout(layout);
  };

  const handleFontSize = (size: string) => {
    console.log('[EditPanel] Font size selected:', size);
    setFontSize(size);
  };

  const handleShowLabels = (val: boolean) => {
    console.log('[EditPanel] Show labels toggled:', val);
    setShowLabels(val);
  };

  const handleCurvedLines = (val: boolean) => {
    console.log('[EditPanel] Curved lines toggled:', val);
    setCurvedLines(val);
  };

  const handleApply = () => {
    console.log('[EditPanel] Apply changes pressed', {
      theme: selectedTheme,
      layout: selectedLayout,
      fontSize,
      showLabels,
      curvedLines,
    });
    router.back();
  };

  const sectionLabel = {
    fontSize: 12 as const,
    fontFamily: 'SpaceGrotesk_600SemiBold',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 12,
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <Stack.Screen
        options={{
          presentation: 'formSheet',
          sheetGrabberVisible: true,
          sheetAllowedDetents: [0.5, 0.85],
          headerShown: false,
        }}
      />

      {/* Handle + header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <Text
          style={{
            fontSize: 17,
            fontFamily: 'SpaceGrotesk_600SemiBold',
            color: COLORS.text,
          }}
        >
          Edit diagram
        </Text>
        <AnimatedPressable
          onPress={handleClose}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: COLORS.surfaceSecondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} color={COLORS.textSecondary} />
        </AnimatedPressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 80,
          gap: 24,
        }}
      >
        {/* Style */}
        <View>
          <Text style={sectionLabel}>STYLE</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {COLOR_THEMES.map(theme => {
              const isSelected = selectedTheme === theme.id;
              return (
                <AnimatedPressable
                  key={theme.id}
                  onPress={() => handleTheme(theme.id)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: isSelected ? `${theme.color}20` : COLORS.surfaceSecondary,
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? theme.color : COLORS.border,
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: theme.color,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: 'SpaceGrotesk_500Medium',
                      color: isSelected ? theme.color : COLORS.textSecondary,
                    }}
                  >
                    {theme.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        {/* Layout */}
        <View>
          <Text style={sectionLabel}>LAYOUT</Text>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: COLORS.surfaceSecondary,
              borderRadius: 10,
              padding: 3,
              gap: 2,
            }}
          >
            {LAYOUTS.map(layout => {
              const isSelected = selectedLayout === layout;
              return (
                <AnimatedPressable
                  key={layout}
                  onPress={() => handleLayout(layout)}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 8,
                    backgroundColor: isSelected ? COLORS.primary : 'transparent',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontFamily: 'SpaceGrotesk_500Medium',
                      color: isSelected ? COLORS.background : COLORS.textSecondary,
                    }}
                  >
                    {layout}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        {/* Font size */}
        <View>
          <Text style={sectionLabel}>FONT SIZE</Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: COLORS.surfaceSecondary,
              borderRadius: 12,
              padding: 4,
              gap: 4,
            }}
          >
            {FONT_SIZES.map(size => {
              const isSelected = fontSize === size;
              return (
                <AnimatedPressable
                  key={size}
                  onPress={() => handleFontSize(size)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 8,
                    backgroundColor: isSelected ? COLORS.primary : 'transparent',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontFamily: 'SpaceGrotesk_500Medium',
                      color: isSelected ? COLORS.background : COLORS.textSecondary,
                    }}
                  >
                    {size}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>

        {/* Connections */}
        <View>
          <Text style={sectionLabel}>CONNECTIONS</Text>
          <View
            style={{
              backgroundColor: COLORS.surfaceSecondary,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: COLORS.border,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: COLORS.divider,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.text,
                }}
              >
                Show labels
              </Text>
              <Switch
                value={showLabels}
                onValueChange={handleShowLabels}
                trackColor={{ false: COLORS.surfaceElevated, true: COLORS.primaryMuted }}
                thumbColor={showLabels ? COLORS.primary : COLORS.textTertiary}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingVertical: 14,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.text,
                }}
              >
                Curved lines
              </Text>
              <Switch
                value={curvedLines}
                onValueChange={handleCurvedLines}
                trackColor={{ false: COLORS.surfaceElevated, true: COLORS.primaryMuted }}
                thumbColor={curvedLines ? COLORS.primary : COLORS.textTertiary}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Apply button */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 16,
          paddingTop: 12,
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
        }}
      >
        <AnimatedPressable
          onPress={handleApply}
          style={{
            backgroundColor: COLORS.primary,
            borderRadius: 14,
            height: 52,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 4px 20px ${COLORS.primaryGlow}`,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontFamily: 'SpaceGrotesk_600SemiBold',
              color: COLORS.background,
            }}
          >
            Apply changes
          </Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}
