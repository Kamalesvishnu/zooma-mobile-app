import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/ZoomaColors';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log('[Splash] Screen mounted, starting entrance animation');
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 8,
          bounciness: 6,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      console.log('[Splash] Auto-navigating to /login');
      router.replace('/login');
    }, 2500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Animated.View
        style={{
          alignItems: 'center',
          opacity,
          transform: [{ scale }],
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: COLORS.primary,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 32px ${COLORS.primaryGlow}, 0 0 64px ${COLORS.primaryMuted}`,
          }}
        >
          <Text
            style={{
              fontSize: 36,
              fontFamily: 'SpaceGrotesk_700Bold',
              color: COLORS.background,
            }}
          >
            Z
          </Text>
        </View>
      </Animated.View>

      <Animated.View style={{ alignItems: 'center', marginTop: 24, opacity: textOpacity }}>
        <Text
          style={{
            fontSize: 36,
            fontFamily: 'SpaceGrotesk_700Bold',
            color: COLORS.primary,
            letterSpacing: -0.5,
          }}
        >
          Zooma
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: 'SpaceGrotesk_400Regular',
            color: COLORS.textSecondary,
            marginTop: 8,
          }}
        >
          Turn ideas into diagrams
        </Text>
      </Animated.View>
    </View>
  );
}
