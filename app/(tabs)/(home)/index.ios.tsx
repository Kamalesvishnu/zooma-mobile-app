import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
} from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Zap,
  GitBranch,
  Brain,
  Database,
  ArrowLeftRight,
  Layers,
  Layout,
  FileText,
  ChevronRight,
  Lightbulb,
  LayoutGrid,
} from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { DiagramContext } from '@/contexts/DiagramContext';

// ─── Colors ──────────────────────────────────────────────────────────────────
const C = {
  background: '#0D0F1A',
  surface: '#161929',
  text: '#F0F2FF',
  textSecondary: '#8B90B8',
  textTertiary: '#4A5080',
  primary: '#00D4B8',
  primaryMuted: 'rgba(0,212,184,0.12)',
  accent: '#7B6FFF',
  accentMuted: 'rgba(123,111,255,0.12)',
  border: 'rgba(240,242,255,0.06)',
  accentBorder: 'rgba(123,111,255,0.15)',
};

// ─── Category config ──────────────────────────────────────────────────────────
type CategoryKey = 'Flowchart' | 'Mind Map' | 'ER Diagram' | 'Sequence' | 'Architecture' | 'Wireframe';

const CATEGORY_CONFIG: Record<CategoryKey, { bg: string; tint: string; Icon: React.ComponentType<{ size: number; color: string }> }> = {
  Flowchart:    { bg: 'rgba(0,212,184,0.2)',    tint: '#00D4B8', Icon: GitBranch },
  'Mind Map':   { bg: 'rgba(123,111,255,0.2)',  tint: '#7B6FFF', Icon: Brain },
  'ER Diagram': { bg: 'rgba(245,158,11,0.2)',   tint: '#F59E0B', Icon: Database },
  Sequence:     { bg: 'rgba(239,68,68,0.15)',   tint: '#EF4444', Icon: ArrowLeftRight },
  Architecture: { bg: 'rgba(0,212,184,0.15)',   tint: '#00D4B8', Icon: Layers },
  Wireframe:    { bg: 'rgba(123,111,255,0.15)', tint: '#7B6FFF', Icon: Layout },
};

const DEFAULT_CATEGORY_CONFIG = {
  bg: 'rgba(139,144,184,0.15)',
  tint: '#8B90B8',
  Icon: FileText,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ─── Section animation wrapper ────────────────────────────────────────────────
function SectionFade({ sectionIndex, children }: { sectionIndex: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: sectionIndex * 70,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: sectionIndex * 70,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

// ─── Diagram card ─────────────────────────────────────────────────────────────
function DiagramCard({
  diagram,
  cardIndex,
}: {
  diagram: { id: string; title: string; category: string; createdAt: string };
  cardIndex: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: cardIndex * 80,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: cardIndex * 80,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const config = CATEGORY_CONFIG[diagram.category as CategoryKey] ?? DEFAULT_CATEGORY_CONFIG;
  const { Icon } = config;
  const dateDisplay = formatDate(diagram.createdAt);

  const handlePress = () => {
    console.log('[Home iOS] Diagram card pressed:', diagram.title, '| category:', diagram.category);
  };

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <AnimatedPressable
        onPress={handlePress}
        style={{
          marginTop: 12,
          backgroundColor: C.surface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: C.border,
          flexDirection: 'row',
          alignItems: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}
      >
        {/* Preview block */}
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            backgroundColor: config.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} color={config.tint} />
        </View>

        {/* Text info */}
        <View style={{ flex: 1, marginLeft: 12, gap: 4 }}>
          <Text
            style={{
              fontSize: 15,
              fontFamily: 'SpaceGrotesk_600SemiBold',
              color: C.text,
            }}
            numberOfLines={1}
          >
            {diagram.title}
          </Text>
          <View
            style={{
              alignSelf: 'flex-start',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 20,
              backgroundColor: C.accentMuted,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontFamily: 'SpaceGrotesk_500Medium',
                color: C.accent,
              }}
            >
              {diagram.category}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 12,
              fontFamily: 'SpaceGrotesk_400Regular',
              color: C.textTertiary,
            }}
          >
            {dateDisplay}
          </Text>
        </View>

        {/* Chevron */}
        <ChevronRight size={16} color={C.textTertiary} />
      </AnimatedPressable>
    </Animated.View>
  );
}

// ─── Tip row ──────────────────────────────────────────────────────────────────
function TipRow({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: C.primary,
          marginTop: 5,
        }}
      />
      <Text
        style={{
          flex: 1,
          fontSize: 13,
          fontFamily: 'SpaceGrotesk_400Regular',
          color: C.textSecondary,
          lineHeight: 18,
        }}
      >
        {text}
      </Text>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { diagrams } = React.use(DiagramContext);
  const recentDiagrams = diagrams.slice(0, 3);

  const handleStartCreating = () => {
    console.log('[Home iOS] Start creating button pressed');
    router.push('/category');
  };

  const handleSeeAll = () => {
    console.log('[Home iOS] See all pressed');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* ── Section 1: Hero Header ── */}
        <SectionFade sectionIndex={0}>
          <View style={{ paddingTop: insets.top + 24, paddingHorizontal: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text
                style={{
                  fontSize: 32,
                  fontFamily: 'SpaceGrotesk_700Bold',
                  color: C.text,
                  letterSpacing: -0.5,
                }}
              >
                Zooma
              </Text>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: C.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: 'SpaceGrotesk_700Bold',
                    color: '#0D0F1A',
                  }}
                >
                  Z
                </Text>
              </View>
            </View>
            <Text
              style={{
                marginTop: 4,
                fontSize: 15,
                fontFamily: 'SpaceGrotesk_400Regular',
                color: C.textSecondary,
              }}
            >
              Turn ideas into diagrams
            </Text>
          </View>
        </SectionFade>

        {/* ── Section 2: Start Button Card ── */}
        <SectionFade sectionIndex={1}>
          <View
            style={{
              marginTop: 28,
              marginHorizontal: 24,
              backgroundColor: C.surface,
              borderRadius: 20,
              padding: 24,
              borderWidth: 1,
              borderColor: C.border,
              boxShadow: '0 4px 24px rgba(0,212,184,0.08)',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: C.primaryMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Zap size={22} color={C.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text
                  style={{
                    fontSize: 18,
                    fontFamily: 'SpaceGrotesk_600SemiBold',
                    color: C.text,
                  }}
                >
                  Ready to create?
                </Text>
                <Text
                  style={{
                    marginTop: 2,
                    fontSize: 13,
                    fontFamily: 'SpaceGrotesk_400Regular',
                    color: C.textSecondary,
                  }}
                >
                  Describe an idea, get a diagram
                </Text>
              </View>
            </View>

            <AnimatedPressable
              onPress={handleStartCreating}
              style={{
                marginTop: 20,
                height: 52,
                borderRadius: 14,
                backgroundColor: C.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'SpaceGrotesk_700Bold',
                  color: '#0D0F1A',
                }}
              >
                Start creating
              </Text>
            </AnimatedPressable>
          </View>
        </SectionFade>

        {/* ── Section 3: Recent Diagrams ── */}
        <SectionFade sectionIndex={2}>
          <View style={{ marginTop: 32, paddingHorizontal: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text
                style={{
                  fontSize: 17,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  color: C.text,
                }}
              >
                Recent diagrams
              </Text>
              <AnimatedPressable onPress={handleSeeAll}>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: 'SpaceGrotesk_500Medium',
                    color: C.primary,
                  }}
                >
                  See all
                </Text>
              </AnimatedPressable>
            </View>

            {recentDiagrams.length > 0 ? (
              recentDiagrams.map((diagram, index) => (
                <DiagramCard key={diagram.id} diagram={diagram} cardIndex={index} />
              ))
            ) : (
              <View
                style={{
                  marginTop: 12,
                  backgroundColor: C.surface,
                  borderRadius: 16,
                  padding: 32,
                  borderWidth: 1,
                  borderColor: C.border,
                  alignItems: 'center',
                }}
              >
                <LayoutGrid size={32} color={C.textTertiary} />
                <Text
                  style={{
                    marginTop: 12,
                    fontSize: 15,
                    fontFamily: 'SpaceGrotesk_600SemiBold',
                    color: C.textSecondary,
                  }}
                >
                  No diagrams yet
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontSize: 13,
                    fontFamily: 'SpaceGrotesk_400Regular',
                    color: C.textTertiary,
                    textAlign: 'center',
                  }}
                >
                  Tap Start to create your first one
                </Text>
              </View>
            )}
          </View>
        </SectionFade>

        {/* ── Section 4: Quick Tips Card ── */}
        <SectionFade sectionIndex={3}>
          <View
            style={{
              marginTop: 28,
              marginHorizontal: 24,
              backgroundColor: 'rgba(123,111,255,0.08)',
              borderRadius: 16,
              padding: 20,
              borderWidth: 1,
              borderColor: C.accentBorder,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Lightbulb size={18} color={C.accent} />
              <Text
                style={{
                  marginLeft: 8,
                  fontSize: 15,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  color: C.text,
                }}
              >
                Quick tips
              </Text>
            </View>
            <View style={{ marginTop: 16, gap: 12 }}>
              <TipRow text="Be specific — the more detail, the better the diagram" />
              <TipRow text="Try different diagram types for the same idea" />
              <TipRow text="Use the Edit panel to customize colors and layout" />
            </View>
          </View>
        </SectionFade>
      </ScrollView>
    </View>
  );
}
