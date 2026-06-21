import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import {
  Brain,
  Database,
  Users,
  Activity,
  Code2,
  Wand2,
  ChevronRight,
  FlaskConical,
  Workflow,
  GitCommit,
} from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { COLORS } from '@/constants/ZoomaColors';
import { processInput, type ProcessedElement } from '@/utils/inputProcessor';
import { generateDiagram } from '@/utils/diagramEngine';

// ─── Types ────────────────────────────────────────────────────────────────────

type DiagramType = {
  id: string;
  label: string;
  description: string;
  Icon: React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;
  color: string;
  sample: string;
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const DIAGRAM_TYPES: DiagramType[] = [
  {
    id: 'Mind Map',
    label: 'Mind Map',
    description: 'Radial idea branches',
    Icon: Brain,
    color: '#7B6FFF',
    sample: 'A mobile app for tracking daily habits and goals',
  },
  {
    id: 'ER Diagram',
    label: 'ER Diagram',
    description: 'Entity relationships',
    Icon: Database,
    color: '#0EA5E9',
    sample: 'An e-commerce system with users, products, orders, and payments',
  },
  {
    id: 'Use Case Diagram',
    label: 'Use Case',
    description: 'Actor interactions',
    Icon: Users,
    color: '#F59E0B',
    sample: 'A library management system for borrowing and returning books',
  },
  {
    id: 'Class Diagram',
    label: 'Class Diagram',
    description: 'OOP structure',
    Icon: Code2,
    color: '#EC4899',
    sample: 'A banking system with accounts, transactions, and customers',
  },
  {
    id: 'Flowchart',
    label: 'Flowchart',
    description: 'Step-by-step logic flow',
    Icon: Activity,
    color: '#00D4B8',
    sample: 'User registration and email verification flow',
  },
  {
    id: 'Test Case Diagram',
    label: 'Test Case',
    description: 'Test suite & assertions',
    Icon: FlaskConical,
    color: '#34D399',
    sample: 'Shopping cart checkout flow integration tests',
  },
  {
    id: 'Business Process Diagram',
    label: 'Business Process',
    description: 'BPMN workflows',
    Icon: Workflow,
    color: '#6366F1',
    sample: 'Customer support ticket resolution flow',
  },
  {
    id: 'Concept Map',
    label: 'Concept Map',
    description: 'Relational semantic web',
    Icon: GitCommit,
    color: '#8B90B8',
    sample: 'Core principles of machine learning and neural networks',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function IdeaInputScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [inputText, setInputText] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Mind Map');
  const [isFocused, setIsFocused] = useState(false);
  const [processedElements, setProcessedElements] = useState<ProcessedElement[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Entrance animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const textAreaAnim = useRef(new Animated.Value(0)).current;
  const sectionLabelAnim = useRef(new Animated.Value(0)).current;
  const chipAnims = useRef(DIAGRAM_TYPES.map(() => new Animated.Value(0))).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(55, [
      headerAnim,
      textAreaAnim,
      sectionLabelAnim,
      ...chipAnims,
      buttonAnim,
    ].map(a =>
      Animated.timing(a, { toValue: 1, duration: 320, useNativeDriver: true })
    )).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = (a: Animated.Value) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
  });

  const selectedDiagramType = DIAGRAM_TYPES.find(d => d.id === selectedType) ?? DIAGRAM_TYPES[0];

  const handleSelectType = (id: string) => {
    console.log('[IdeaInput] Diagram type selected:', id);
    setSelectedType(id);
  };

  const handleSampleInput = () => {
    const sample = selectedDiagramType.sample;
    console.log('[IdeaInput] Sample input button pressed, type:', selectedType, '→ filling:', sample);
    setInputText(sample);
  };

  const handleGenerate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    console.log('[IdeaInput] Generate button pressed — category:', category, 'diagramType:', selectedType, 'input:', trimmed);

    setIsLoading(true);
    const { authClient } = require('@/utils/authClient');
    const Constants = require('expo-constants').default;
    const backendUrl = Constants.expoConfig?.extra?.backendUrl ?? 'http://localhost:3001';

    try {
      console.log('[IdeaInput] Contacting AI generation backend at:', `${backendUrl}/api/generate-diagram`);

      // Retrieve auth session token if available
      const sessionRes = await authClient.getSession();
      const session = sessionRes?.data ?? null;
      const token = session?.session?.token;

      const response = await fetch(`${backendUrl}/api/generate-diagram`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          idea: trimmed,
          category: selectedType
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();
      console.log('[IdeaInput] AI Generation successful, layout nodes:', data.nodes?.length);

      router.push({
        pathname: '/diagram-output',
        params: {
          category: category ?? '',
          input: trimmed,
          diagramType: selectedType,
          idea: trimmed,
          title: data.title || trimmed.slice(0, 30),
          diagramData: JSON.stringify(data),
        },
      });
    } catch (err) {
      console.warn('[IdeaInput] Backend AI generation failed. Falling back to local client generator.', err);

      // Fallback local engine
      const elements = processInput(trimmed, selectedType);
      setProcessedElements(elements);
      const diagramData = generateDiagram(trimmed, selectedType);
      const title = trimmed.length > 40 ? trimmed.slice(0, 40) + '…' : trimmed;

      router.push({
        pathname: '/diagram-output',
        params: {
          category: category ?? '',
          input: trimmed,
          diagramType: selectedType,
          idea: trimmed,
          title,
          diagramData: JSON.stringify(diagramData),
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const canGenerate = inputText.trim().length > 0;
  const generateBg = canGenerate ? COLORS.primary : COLORS.surfaceSecondary;
  const generateTextColor = canGenerate ? COLORS.background : COLORS.textTertiary;

  const safeCategory = category ?? 'General';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <Stack.Screen
        options={{
          title: safeCategory,
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.text },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 48,
          gap: 0,
        }}
      >
        {/* Header blurb */}
        <Animated.View style={[animStyle(headerAnim), { marginBottom: 24 }]}>
          <Text style={{
            fontFamily: 'SpaceGrotesk_400Regular',
            fontSize: 15,
            color: COLORS.textSecondary,
            lineHeight: 22,
          }}>
            Describe what you want to visualize and pick a diagram type.
          </Text>
        </Animated.View>

        {/* Text area card */}
        <Animated.View style={[animStyle(textAreaAnim), { marginBottom: 24 }]}>
          <View style={{
            backgroundColor: COLORS.surface,
            borderRadius: 16,
            borderWidth: isFocused ? 1.5 : 1,
            borderColor: isFocused ? COLORS.primary : COLORS.border,
            overflow: 'hidden',
            boxShadow: isFocused
              ? `0 0 0 3px ${COLORS.primaryGlow}`
              : '0 2px 8px rgba(0,0,0,0.2)',
          }}>
            {/* Label row */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingTop: 14,
              paddingBottom: 8,
            }}>
              <Text style={{
                fontFamily: 'SpaceGrotesk_600SemiBold',
                fontSize: 12,
                color: isFocused ? COLORS.primary : COLORS.textTertiary,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
              }}>
                Your idea
              </Text>
              <AnimatedPressable
                onPress={handleSampleInput}
                scaleValue={0.95}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: COLORS.accentMuted,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Wand2 size={12} color={COLORS.accent} />
                <Text style={{
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  fontSize: 11,
                  color: COLORS.accent,
                }}>
                  Sample input
                </Text>
              </AnimatedPressable>
            </View>

            {/* Input */}
            <TextInput
              value={inputText}
              onChangeText={(text) => {
                setInputText(text);
              }}
              onFocus={() => {
                console.log('[IdeaInput] Text area focused');
                setIsFocused(true);
              }}
              onBlur={() => setIsFocused(false)}
              placeholder="Describe your idea or system"
              placeholderTextColor={COLORS.textTertiary}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              style={{
                fontFamily: 'SpaceGrotesk_400Regular',
                fontSize: 15,
                color: COLORS.text,
                lineHeight: 22,
                paddingHorizontal: 16,
                paddingBottom: 16,
                minHeight: 140,
              }}
            />

            {/* Character count */}
            <View style={{
              paddingHorizontal: 16,
              paddingBottom: 12,
              alignItems: 'flex-end',
            }}>
              <Text style={{
                fontFamily: 'SpaceGrotesk_400Regular',
                fontSize: 11,
                color: COLORS.textTertiary,
              }}>
                {inputText.length}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Diagram type section label */}
        <Animated.View style={[animStyle(sectionLabelAnim), { marginBottom: 12 }]}>
          <Text style={{
            fontFamily: 'SpaceGrotesk_600SemiBold',
            fontSize: 13,
            color: COLORS.textSecondary,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}>
            Diagram type
          </Text>
        </Animated.View>

        {/* Diagram type chips */}
        <View style={{ gap: 10, marginBottom: 32 }}>
          {DIAGRAM_TYPES.map((type, index) => {
            const isSelected = selectedType === type.id;
            const chipBg = isSelected ? hexToRgba(type.color, 0.10) : COLORS.surface;
            const chipBorder = isSelected ? type.color : COLORS.border;
            const chipBorderWidth = isSelected ? 1.5 : 1;
            const labelColor = isSelected ? type.color : COLORS.text;
            const descColor = isSelected ? hexToRgba(type.color, 0.7) : COLORS.textSecondary;

            return (
              <Animated.View key={type.id} style={animStyle(chipAnims[index])}>
                <AnimatedPressable
                  scaleValue={0.97}
                  onPress={() => handleSelectType(type.id)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    backgroundColor: chipBg,
                    borderRadius: 14,
                    borderWidth: chipBorderWidth,
                    borderColor: chipBorder,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    boxShadow: isSelected
                      ? `0 4px 16px ${hexToRgba(type.color, 0.15)}`
                      : '0 2px 8px rgba(0,0,0,0.15)',
                  }}
                >
                  {/* Icon circle */}
                  <View style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: hexToRgba(type.color, isSelected ? 0.18 : 0.10),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <type.Icon size={20} color={type.color} />
                  </View>

                  {/* Labels */}
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontFamily: 'SpaceGrotesk_600SemiBold',
                      fontSize: 15,
                      color: labelColor,
                    }}>
                      {type.label}
                    </Text>
                    <Text style={{
                      fontFamily: 'SpaceGrotesk_400Regular',
                      fontSize: 12,
                      color: descColor,
                      marginTop: 2,
                    }}>
                      {type.description}
                    </Text>
                  </View>

                  {/* Selection indicator */}
                  {isSelected ? (
                    <View style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: type.color,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <ChevronRight size={13} color={COLORS.background} strokeWidth={2.5} />
                    </View>
                  ) : (
                    <View style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 1.5,
                      borderColor: COLORS.border,
                    }} />
                  )}
                </AnimatedPressable>
              </Animated.View>
            );
          })}
        </View>

        {/* Generate button */}
        <Animated.View style={animStyle(buttonAnim)}>
          <AnimatedPressable
            onPress={handleGenerate}
            disabled={!canGenerate || isLoading}
            scaleValue={0.97}
            style={{
              height: 54,
              borderRadius: 14,
              backgroundColor: !canGenerate || isLoading ? COLORS.surfaceSecondary : COLORS.primary,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 8,
              boxShadow: canGenerate && !isLoading ? `0 6px 20px ${COLORS.primaryGlow}` : undefined,
            }}
          >
            <Wand2 size={18} color={!canGenerate || isLoading ? COLORS.textTertiary : COLORS.background} />
            <Text style={{
              fontFamily: 'SpaceGrotesk_700Bold',
              fontSize: 16,
              color: !canGenerate || isLoading ? COLORS.textTertiary : COLORS.background,
            }}>
              {isLoading ? 'Generating...' : 'Generate diagram'}
            </Text>
          </AnimatedPressable>
        </Animated.View>
      </ScrollView>

      {isLoading && (
        <View style={{
          position: 'absolute',
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(13,15,26,0.85)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        }}>
          <ActivityIndicator size="large" color="#00D4B8" />
          <Text style={{
            fontFamily: 'SpaceGrotesk_700Bold',
            fontSize: 18,
            color: '#F0F2FF',
            marginTop: 20,
          }}>
            Generating Diagram...
          </Text>
          <Text style={{
            fontFamily: 'SpaceGrotesk_400Regular',
            fontSize: 13,
            color: '#8B90B8',
            marginTop: 8,
            textAlign: 'center',
            paddingHorizontal: 40,
          }}>
            AI is analyzing your idea and designing an optimal visual layout
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
