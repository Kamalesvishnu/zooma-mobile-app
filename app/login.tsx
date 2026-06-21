import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Eye, EyeOff } from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { COLORS } from '@/constants/ZoomaColors';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  // Stagger animation refs — logo, title, email field, password field, button
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoY = useRef(new Animated.Value(16)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(16)).current;
  const field1Opacity = useRef(new Animated.Value(0)).current;
  const field1Y = useRef(new Animated.Value(16)).current;
  const field2Opacity = useRef(new Animated.Value(0)).current;
  const field2Y = useRef(new Animated.Value(16)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    console.log('[Login] Screen mounted, starting stagger animation');
    const make = (op: Animated.Value, y: Animated.Value) =>
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 350, useNativeDriver: true }),
      ]);

    Animated.stagger(60, [
      make(logoOpacity, logoY),
      make(titleOpacity, titleY),
      make(field1Opacity, field1Y),
      make(field2Opacity, field2Y),
      make(btnOpacity, btnY),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateEmail = (val: string) => {
    if (!val.trim()) return 'Email is required';
    if (!val.includes('@') || !val.includes('.')) return 'Enter a valid email address';
    return '';
  };

  const validatePassword = (val: string) => {
    if (!val) return 'Password is required';
    return '';
  };

  const [loading, setLoading] = useState(false);
  const { authClient } = require('@/utils/authClient');

  const handleSignIn = async () => {
    console.log('[Login] Sign in button pressed, email:', email);
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);
    if (eErr || pErr) {
      console.log('[Login] Validation failed:', { emailError: eErr, passwordError: pErr });
      return;
    }
    
    setLoading(true);
    try {
      console.log('[Login] Calling authClient.signIn.email');
      await authClient.signIn.email({
        email,
        password,
      });
      console.log('[Login] Sign in successful');
      router.replace('/(tabs)/(home)');
    } catch (err: any) {
      console.error('[Login] Sign in failed:', err);
      setPasswordError(err?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToSignup = () => {
    console.log('[Login] Navigate to signup pressed');
    router.push('/signup');
  };

  const handleTogglePassword = () => {
    const next = !showPassword;
    console.log('[Login] Toggle password visibility:', next);
    setShowPassword(next);
  };

  const emailBorderColor = emailError ? COLORS.danger : emailFocused ? COLORS.primary : COLORS.border;
  const passwordBorderColor = passwordError ? COLORS.danger : passwordFocused ? COLORS.primary : COLORS.border;

  const eyeIcon = showPassword
    ? <EyeOff size={20} color={COLORS.textTertiary} />
    : <Eye size={20} color={COLORS.textTertiary} />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top section */}
        <View
          style={{
            alignItems: 'center',
            paddingTop: insets.top + 48,
            paddingHorizontal: 24,
          }}
        >
          {/* Logo mark */}
          <Animated.View style={{ opacity: logoOpacity, transform: [{ translateY: logoY }] }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: COLORS.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 28,
                  fontFamily: 'SpaceGrotesk_700Bold',
                  color: '#FFFFFF',
                  lineHeight: 34,
                }}
              >
                Z
              </Text>
            </View>
          </Animated.View>

          {/* Title + subtitle */}
          <Animated.View
            style={{
              opacity: titleOpacity,
              transform: [{ translateY: titleY }],
              alignItems: 'center',
              marginTop: 20,
            }}
          >
            <Text
              style={{
                fontSize: 30,
                fontFamily: 'SpaceGrotesk_700Bold',
                color: COLORS.text,
                letterSpacing: -0.5,
              }}
            >
              Welcome back
            </Text>
            <Text
              style={{
                fontSize: 15,
                fontFamily: 'SpaceGrotesk_400Regular',
                color: COLORS.textSecondary,
                marginTop: 6,
              }}
            >
              Sign in to continue
            </Text>
          </Animated.View>
        </View>

        {/* Form section */}
        <View style={{ marginTop: 40, paddingHorizontal: 24 }}>
          {/* Email field */}
          <Animated.View style={{ opacity: field1Opacity, transform: [{ translateY: field1Y }] }}>
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'SpaceGrotesk_500Medium',
                color: COLORS.textSecondary,
                marginBottom: 8,
              }}
            >
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={val => {
                setEmail(val);
                if (emailError) setEmailError(validateEmail(val));
              }}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => {
                setEmailFocused(false);
                if (email) setEmailError(validateEmail(email));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textTertiary}
              style={{
                backgroundColor: COLORS.surfaceSecondary,
                borderRadius: 12,
                borderWidth: emailFocused ? 1.5 : 1,
                borderColor: emailBorderColor,
                paddingHorizontal: 16,
                height: 52,
                fontSize: 15,
                fontFamily: 'SpaceGrotesk_400Regular',
                color: COLORS.text,
              }}
            />
            {emailError ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {emailError}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Password field */}
          <Animated.View style={{ opacity: field2Opacity, transform: [{ translateY: field2Y }] }}>
            <Text
              style={{
                fontSize: 13,
                fontFamily: 'SpaceGrotesk_500Medium',
                color: COLORS.textSecondary,
                marginBottom: 8,
              }}
            >
              Password
            </Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                value={password}
                onChangeText={val => {
                  setPassword(val);
                  if (passwordError) setPasswordError(validatePassword(val));
                }}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => {
                  setPasswordFocused(false);
                  if (password) setPasswordError(validatePassword(password));
                }}
                secureTextEntry={!showPassword}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textTertiary}
                style={{
                  backgroundColor: COLORS.surfaceSecondary,
                  borderRadius: 12,
                  borderWidth: passwordFocused ? 1.5 : 1,
                  borderColor: passwordBorderColor,
                  paddingHorizontal: 16,
                  paddingRight: 52,
                  height: 52,
                  fontSize: 15,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.text,
                }}
              />
              <AnimatedPressable
                onPress={handleTogglePassword}
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  width: 52,
                  height: 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {eyeIcon}
              </AnimatedPressable>
            </View>
            {passwordError ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {passwordError}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Sign in button + signup link */}
          <Animated.View style={{ opacity: btnOpacity, transform: [{ translateY: btnY }] }}>
            <AnimatedPressable
              onPress={handleSignIn}
              disabled={loading}
              style={{
                backgroundColor: loading ? COLORS.surfaceSecondary : COLORS.primary,
                borderRadius: 14,
                height: 52,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'SpaceGrotesk_700Bold',
                  color: loading ? COLORS.textTertiary : COLORS.background,
                }}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleGoToSignup}
              style={{
                marginTop: 24,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.textSecondary,
                }}
              >
                {"Don't have an account? "}
                <Text
                  style={{
                    fontFamily: 'SpaceGrotesk_600SemiBold',
                    color: COLORS.primary,
                  }}
                >
                  Sign up
                </Text>
              </Text>
            </AnimatedPressable>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
