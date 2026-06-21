import React, { useContext, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Animated,
} from 'react-native';
import { router, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, Clock } from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { DiagramPreview } from '@/components/DiagramPreview';
import { CategoryBadge } from '@/components/CategoryBadge';
import { DiagramContext } from '@/contexts/DiagramContext';
import { COLORS } from '@/constants/ZoomaColors';

function formatDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function AnimatedItem({ index, children }: { index: number; children: React.ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: index * 60,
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

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { diagrams } = useContext(DiagramContext);
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = diagrams.filter(d => {
    const q = query.toLowerCase();
    return (
      d.title.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      d.idea.toLowerCase().includes(q)
    );
  });

  const handleSearchChange = (text: string) => {
    console.log('[History] Search query changed:', text);
    setQuery(text);
  };

  const handleDiagramPress = (id: string, title: string, category: string, idea: string) => {
    console.log('[History] Diagram pressed:', title);
    router.push({
      pathname: '/diagram-output',
      params: { id, title, category, idea },
    });
  };

  const handleCreateFirst = () => {
    console.log('[History] Create first diagram pressed');
    router.push('/category');
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack.Screen
        options={{
          title: 'History',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.text },
          headerShadowVisible: false,
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 20,
          gap: 16,
        }}
      >
        {/* Search bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: COLORS.surfaceSecondary,
            borderRadius: 12,
            borderWidth: 1.5,
            borderColor: searchFocused ? COLORS.primary : COLORS.border,
            paddingHorizontal: 12,
            gap: 8,
          }}
        >
          <Search size={18} color={COLORS.textSecondary} />
          <TextInput
            value={query}
            onChangeText={handleSearchChange}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search diagrams..."
            placeholderTextColor={COLORS.textTertiary}
            style={{
              flex: 1,
              paddingVertical: 12,
              fontSize: 15,
              fontFamily: 'SpaceGrotesk_400Regular',
              color: COLORS.text,
            }}
          />
        </View>

        {/* Count */}
        {filtered.length > 0 && (
          <Text
            style={{
              fontSize: 13,
              fontFamily: 'SpaceGrotesk_400Regular',
              color: COLORS.textSecondary,
            }}
          >
            {filtered.length}
            {' '}
            {filtered.length === 1 ? 'diagram' : 'diagrams'}
          </Text>
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: 80,
              gap: 16,
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                backgroundColor: COLORS.primaryMuted,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Clock size={32} color={COLORS.primary} />
            </View>
            <Text
              style={{
                fontSize: 17,
                fontFamily: 'SpaceGrotesk_600SemiBold',
                color: COLORS.text,
              }}
            >
              No diagrams yet
            </Text>
            <Text
              style={{
                fontSize: 14,
                fontFamily: 'SpaceGrotesk_400Regular',
                color: COLORS.textSecondary,
                textAlign: 'center',
                maxWidth: 260,
              }}
            >
              Your saved diagrams will appear here for quick access
            </Text>
            <AnimatedPressable
              onPress={handleCreateFirst}
              style={{
                backgroundColor: COLORS.primary,
                borderRadius: 12,
                paddingVertical: 12,
                paddingHorizontal: 24,
                marginTop: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'SpaceGrotesk_600SemiBold',
                  color: COLORS.background,
                }}
              >
                Create your first diagram
              </Text>
            </AnimatedPressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filtered.map((diagram, index) => {
              const dateDisplay = formatDate(diagram.createdAt);
              return (
                <AnimatedItem key={diagram.id} index={index}>
                  <AnimatedPressable
                    onPress={() =>
                      handleDiagramPress(diagram.id, diagram.title, diagram.category, diagram.idea)
                    }
                    style={{
                      backgroundColor: COLORS.surface,
                      borderRadius: 16,
                      padding: 16,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}
                  >
                    <DiagramPreview
                      category={diagram.category}
                      colorScheme={diagram.colorScheme}
                    />
                    <View style={{ flex: 1, gap: 6 }}>
                      <CategoryBadge category={diagram.category} />
                      <Text
                        style={{
                          fontSize: 15,
                          fontFamily: 'SpaceGrotesk_600SemiBold',
                          color: COLORS.text,
                        }}
                        numberOfLines={1}
                      >
                        {diagram.title}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          fontFamily: 'SpaceGrotesk_400Regular',
                          color: COLORS.textSecondary,
                        }}
                      >
                        {dateDisplay}
                      </Text>
                    </View>
                  </AnimatedPressable>
                </AnimatedItem>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
