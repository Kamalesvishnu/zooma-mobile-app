import React, { useRef, useEffect, useState } from 'react';
import { ScrollView, View, Text, Animated, useWindowDimensions } from 'react-native';
import { Stack, router } from 'expo-router';
import {
  Briefcase, GraduationCap, Cpu, User, Sparkles, LayoutGrid, Check,
} from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';

type Category = {
  name: string;
  description: string;
  color: string;
  Icon: React.ComponentType<{ size: number; color: string }>;
};

const CATEGORIES: Category[] = [
  { name: 'Business',    description: 'Charts, workflows & strategy',    color: '#00D4B8', Icon: Briefcase },
  { name: 'Education',   description: 'Concepts, timelines & study',     color: '#7B6FFF', Icon: GraduationCap },
  { name: 'Technology',  description: 'Systems, APIs & architecture',    color: '#F59E0B', Icon: Cpu },
  { name: 'Personal',    description: 'Goals, habits & life planning',   color: '#EC4899', Icon: User },
  { name: 'Creative',    description: 'Brainstorming & mind maps',       color: '#34D399', Icon: Sparkles },
  { name: 'Other',       description: 'Anything else',                   color: '#8B90B8', Icon: LayoutGrid },
];

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function CategoryScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = (screenWidth - 40 - 12) / 2;
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const subtitleAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef(CATEGORIES.map(() => new Animated.Value(0))).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(50, [subtitleAnim, ...cardAnims, buttonAnim].map(a =>
      Animated.timing(a, { toValue: 1, duration: 300, useNativeDriver: true })
    )).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = (a: Animated.Value) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  });

  const handleSelect = (name: string) => {
    const next = selectedCategory === name ? null : name;
    console.log('[Category] Card pressed:', name, '→ selected:', next);
    setSelectedCategory(next);
  };

  const handleContinue = () => {
    if (!selectedCategory) return;
    console.log('[Category] Continue pressed with category:', selectedCategory);
    router.push({ pathname: '/idea-input', params: { category: selectedCategory } });
  };

  const buttonLabel = selectedCategory ? 'Continue' : 'Select a category';
  const buttonBg = selectedCategory ? '#00D4B8' : '#1E2235';
  const buttonTextColor = selectedCategory ? '#0D0F1A' : '#4A5080';

  return (
    <>
      <Stack.Screen options={{ title: 'Choose type', headerBackButtonDisplayMode: 'minimal' }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: '#0D0F1A' }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 48 }}
      >
        {/* Subtitle */}
        <Animated.View style={animStyle(subtitleAnim)}>
          <Text style={{
            fontFamily: 'SpaceGrotesk_400Regular',
            fontSize: 15,
            color: '#8B90B8',
            marginBottom: 24,
          }}>
            What kind of diagram do you need?
          </Text>
        </Animated.View>

        {/* Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {CATEGORIES.map((cat, index) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <Animated.View key={cat.name} style={animStyle(cardAnims[index])}>
                <AnimatedPressable scaleValue={0.96} onPress={() => handleSelect(cat.name)}>
                  <View style={{
                    width: cardWidth,
                    minHeight: 130,
                    borderRadius: 16,
                    padding: 18,
                    backgroundColor: isSelected ? hexToRgba(cat.color, 0.10) : '#161929',
                    borderWidth: isSelected ? 1.5 : 1,
                    borderColor: isSelected ? cat.color : 'rgba(240,242,255,0.06)',
                    boxShadow: isSelected ? '0 4px 16px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.2)',
                  }}>
                    {/* Checkmark badge */}
                    {isSelected && (
                      <View style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        backgroundColor: cat.color,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}>
                        <Check size={12} color="#FFFFFF" />
                      </View>
                    )}

                    {/* Icon */}
                    <View style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: hexToRgba(cat.color, 0.15),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                      <cat.Icon size={22} color={cat.color} />
                    </View>

                    {/* Name */}
                    <Text style={{
                      fontFamily: 'SpaceGrotesk_600SemiBold',
                      fontSize: 15,
                      color: '#F0F2FF',
                      marginTop: 12,
                    }}>
                      {cat.name}
                    </Text>

                    {/* Description */}
                    <Text numberOfLines={2} style={{
                      fontFamily: 'SpaceGrotesk_400Regular',
                      fontSize: 12,
                      color: '#8B90B8',
                      marginTop: 3,
                    }}>
                      {cat.description}
                    </Text>
                  </View>
                </AnimatedPressable>
              </Animated.View>
            );
          })}
        </View>

        {/* Continue button */}
        <Animated.View style={[animStyle(buttonAnim), { marginTop: 32 }]}>
          <AnimatedPressable
            onPress={handleContinue}
            disabled={!selectedCategory}
            style={{
              height: 52,
              borderRadius: 14,
              backgroundColor: buttonBg,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{
              fontFamily: 'SpaceGrotesk_700Bold',
              fontSize: 16,
              color: buttonTextColor,
            }}>
              {buttonLabel}
            </Text>
          </AnimatedPressable>
        </Animated.View>
      </ScrollView>
    </>
  );
}
