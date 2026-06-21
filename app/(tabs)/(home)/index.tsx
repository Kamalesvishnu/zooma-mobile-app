import React, { useRef, useEffect } from 'react';
import { ScrollView, View, Text, Animated } from 'react-native';
import { Stack, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Zap, GitBranch, Brain, Database, ArrowLeftRight,
  Layers, Layout, FileText, ChevronRight, Lightbulb, LayoutGrid,
} from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { DiagramContext } from '@/contexts/DiagramContext';

type CategoryKey = 'Flowchart' | 'Mind Map' | 'ER Diagram' | 'Sequence' | 'Architecture' | 'Wireframe';

const CATEGORY_CONFIG: Record<CategoryKey, { bg: string; color: string; Icon: React.ComponentType<{ size: number; color: string }> }> = {
  'Flowchart':    { bg: 'rgba(0,212,184,0.2)',    color: '#00D4B8', Icon: GitBranch },
  'Mind Map':     { bg: 'rgba(123,111,255,0.2)',  color: '#7B6FFF', Icon: Brain },
  'ER Diagram':   { bg: 'rgba(245,158,11,0.2)',   color: '#F59E0B', Icon: Database },
  'Sequence':     { bg: 'rgba(239,68,68,0.15)',   color: '#EF4444', Icon: ArrowLeftRight },
  'Architecture': { bg: 'rgba(0,212,184,0.15)',   color: '#00D4B8', Icon: Layers },
  'Wireframe':    { bg: 'rgba(123,111,255,0.15)', color: '#7B6FFF', Icon: Layout },
};
const DEFAULT_CONFIG = { bg: 'rgba(139,144,184,0.15)', color: '#8B90B8', Icon: FileText };

function getCategoryConfig(cat: string) {
  return CATEGORY_CONFIG[cat as CategoryKey] ?? DEFAULT_CONFIG;
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const ctx = React.useContext(DiagramContext);
  const diagrams = ctx?.diagrams ?? [];
  const recent = diagrams.slice(0, 3);

  const heroAnim      = useRef(new Animated.Value(0)).current;
  const startCardAnim = useRef(new Animated.Value(0)).current;
  const recentHdrAnim = useRef(new Animated.Value(0)).current;
  const cardsAreaAnim = useRef(new Animated.Value(0)).current;
  const tipsCardAnim  = useRef(new Animated.Value(0)).current;
  const cardAnims     = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;

  useEffect(() => {
    Animated.stagger(70, [heroAnim, startCardAnim, recentHdrAnim, cardsAreaAnim, tipsCardAnim].map(a =>
      Animated.timing(a, { toValue: 1, duration: 350, useNativeDriver: true })
    )).start();
    Animated.stagger(80, cardAnims.map(a =>
      Animated.timing(a, { toValue: 1, duration: 350, useNativeDriver: true })
    )).start();
  }, [heroAnim, startCardAnim, recentHdrAnim, cardsAreaAnim, tipsCardAnim, cardAnims]);

  const sec = (a: Animated.Value) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  });

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        style={{ backgroundColor: '#0D0F1A' }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero */}
        <Animated.View style={[sec(heroAnim), { paddingTop: insets.top + 24, paddingHorizontal: 24 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_700Bold', fontSize: 32, color: '#F0F2FF' }}>Zooma</Text>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#00D4B8', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: '#0D0F1A' }}>Z</Text>
            </View>
          </View>
          <Text style={{ fontFamily: 'SpaceGrotesk_400Regular', fontSize: 15, color: '#8B90B8', marginTop: 4 }}>
            Turn ideas into diagrams
          </Text>
        </Animated.View>

        {/* Start Card */}
        <Animated.View style={[sec(startCardAnim), { marginTop: 28, marginHorizontal: 24 }]}>
          <View style={{ backgroundColor: '#161929', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: 'rgba(240,242,255,0.06)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,212,184,0.12)', justifyContent: 'center', alignItems: 'center' }}>
                <Zap size={22} color="#00D4B8" />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 18, color: '#F0F2FF' }}>Ready to create?</Text>
                <Text style={{ fontFamily: 'SpaceGrotesk_400Regular', fontSize: 13, color: '#8B90B8', marginTop: 2 }}>Describe an idea, get a diagram</Text>
              </View>
            </View>
            <AnimatedPressable
              onPress={() => {
                console.log('[HomeScreen] Start creating button pressed');
                router.push('/category');
              }}
              style={{ marginTop: 20, height: 52, borderRadius: 14, backgroundColor: '#00D4B8', justifyContent: 'center', alignItems: 'center' }}
            >
              <Text style={{ fontFamily: 'SpaceGrotesk_700Bold', fontSize: 16, color: '#0D0F1A' }}>Start creating</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>

        {/* Recent header */}
        <Animated.View style={[sec(recentHdrAnim), { marginTop: 32, paddingHorizontal: 24 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 17, color: '#F0F2FF' }}>Recent diagrams</Text>
            <AnimatedPressable onPress={() => {
              console.log('[HomeScreen] See all pressed');
            }}>
              <Text style={{ fontFamily: 'SpaceGrotesk_500Medium', fontSize: 13, color: '#00D4B8' }}>See all</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>

        {/* Cards */}
        <Animated.View style={[sec(cardsAreaAnim), { paddingHorizontal: 24 }]}>
          {recent.length === 0 ? (
            <View style={{ backgroundColor: '#161929', borderRadius: 16, padding: 32, borderWidth: 1, borderColor: 'rgba(240,242,255,0.06)', alignItems: 'center', marginTop: 12 }}>
              <LayoutGrid size={32} color="#4A5080" />
              <Text style={{ fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 15, color: '#8B90B8', marginTop: 12 }}>No diagrams yet</Text>
              <Text style={{ fontFamily: 'SpaceGrotesk_400Regular', fontSize: 13, color: '#4A5080', marginTop: 4, textAlign: 'center' }}>Tap Start to create your first one</Text>
            </View>
          ) : (
            recent.map((diagram, index) => {
              const cfg = getCategoryConfig(diagram.category);
              const ca = cardAnims[index];
              const dateDisplay = formatDate(diagram.createdAt);
              return (
                <Animated.View key={diagram.id} style={{ opacity: ca, transform: [{ translateY: ca.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }], marginTop: 12 }}>
                  <AnimatedPressable onPress={() => {
                    console.log('[HomeScreen] Diagram card pressed:', diagram.id, diagram.title);
                    router.push({
                      pathname: '/diagram-output',
                      params: { id: diagram.id, title: diagram.title, category: diagram.category, idea: diagram.idea }
                    });
                  }}>
                    <View style={{ backgroundColor: '#161929', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(240,242,255,0.06)', flexDirection: 'row', alignItems: 'center' }}>
                      <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: cfg.bg, justifyContent: 'center', alignItems: 'center' }}>
                        <cfg.Icon size={18} color={cfg.color} />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12, gap: 4 }}>
                        <Text numberOfLines={1} style={{ fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 15, color: '#F0F2FF' }}>{diagram.title}</Text>
                        <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, backgroundColor: 'rgba(123,111,255,0.12)', alignSelf: 'flex-start' }}>
                          <Text style={{ fontFamily: 'SpaceGrotesk_500Medium', fontSize: 11, color: '#7B6FFF' }}>{diagram.category}</Text>
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk_400Regular', fontSize: 12, color: '#4A5080' }}>{dateDisplay}</Text>
                      </View>
                      <ChevronRight size={16} color="#4A5080" />
                    </View>
                  </AnimatedPressable>
                </Animated.View>
              );
            })
          )}
        </Animated.View>

        {/* Quick Tips */}
        <Animated.View style={[sec(tipsCardAnim), { marginTop: 28, marginHorizontal: 24 }]}>
          <View style={{ backgroundColor: 'rgba(123,111,255,0.08)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(123,111,255,0.15)' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Lightbulb size={18} color="#7B6FFF" />
              <Text style={{ fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 15, color: '#F0F2FF', marginLeft: 8 }}>Quick tips</Text>
            </View>
            <View style={{ marginTop: 16, gap: 12 }}>
              {[
                'Be specific — the more detail, the better the diagram',
                'Try different diagram types for the same idea',
                'Use the Edit panel to customize colors and layout',
              ].map((tip, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#00D4B8', marginTop: 5 }} />
                  <Text style={{ fontFamily: 'SpaceGrotesk_400Regular', fontSize: 13, color: '#8B90B8', flex: 1 }}>{tip}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </>
  );
}
