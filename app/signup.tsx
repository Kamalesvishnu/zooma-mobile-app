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
import { ArrowLeft, Eye, EyeOff } from 'lucide-react-native';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { COLORS } from '@/constants/ZoomaColors';

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [focused, setFocused] = useState<Record<string, boolean>>({});

  // Stagger animation refs — back+title, name, email, password, confirm, button
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(16)).current;
  const field1Opacity = useRef(new Animated.Value(0)).current;
  const field1Y = useRef(new Animated.Value(16)).current;
  const field2Opacity = useRef(new Animated.Value(0)).current;
  const field2Y = useRef(new Animated.Value(16)).current;
  const field3Opacity = useRef(new Animated.Value(0)).current;
  const field3Y = useRef(new Animated.Value(16)).current;
  const field4Opacity = useRef(new Animated.Value(0)).current;
  const field4Y = useRef(new Animated.Value(16)).current;
  const btnOpacity = useRef(new Animated.Value(0)).current;
  const btnY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    console.log('[Signup] Screen mounted, starting stagger animation');
    const make = (op: Animated.Value, y: Animated.Value) =>
      Animated.parallel([
        Animated.timing(op, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 350, useNativeDriver: true }),
      ]);

    Animated.stagger(60, [
      make(headerOpacity, headerY),
      make(field1Opacity, field1Y),
      make(field2Opacity, field2Y),
      make(field3Opacity, field3Y),
      make(field4Opacity, field4Y),
      make(btnOpacity, btnY),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!email.includes('@') || !email.includes('.')) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords don't match";
    }
    return newErrors;
  };

  const [loading, setLoading] = useState(false);
  const { authClient } = require('@/utils/authClient');

  const handleCreate = async () => {
    console.log('[Signup] Create account pressed, email:', email);
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      console.log('[Signup] Validation failed:', newErrors);
      return;
    }
    
    setLoading(true);
    try {
      console.log('[Signup] Calling authClient.signUp.email');
      await authClient.signUp.email({
        email,
        password,
        name,
      });
      console.log('[Signup] Sign up successful');
      router.replace('/(tabs)/(home)');
    } catch (err: any) {
      console.error('[Signup] Sign up failed:', err);
      setErrors(prev => ({
        ...prev,
        email: err?.message || 'Failed to create account. Email may already be in use.',
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    console.log('[Signup] Back button pressed');
    router.back();
  };

  const handleTogglePassword = () => {
    const next = !showPassword;
    console.log('[Signup] Toggle password visibility:', next);
    setShowPassword(next);
  };

  const handleToggleConfirm = () => {
    const next = !showConfirm;
    console.log('[Signup] Toggle confirm password visibility:', next);
    setShowConfirm(next);
  };

  const setFocusedField = (field: string, val: boolean) =>
    setFocused(f => ({ ...f, [field]: val }));

  const clearError = (field: string) =>
    setErrors(e => ({ ...e, [field]: '' }));

  const borderColor = (field: string) =>
    errors[field] ? COLORS.danger : focused[field] ? COLORS.primary : COLORS.border;

  const borderWidth = (field: string) => (focused[field] ? 1.5 : 1);

  const baseInputStyle = (field: string) => ({
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: 12,
    borderWidth: borderWidth(field),
    borderColor: borderColor(field),
    paddingHorizontal: 16,
    height: 52,
    fontSize: 15 as const,
    fontFamily: 'SpaceGrotesk_400Regular',
    color: COLORS.text,
  });

  const labelStyle = {
    fontSize: 13 as const,
    fontFamily: 'SpaceGrotesk_500Medium',
    color: COLORS.textSecondary,
    marginBottom: 8,
  };

  const passwordEyeIcon = showPassword
    ? <EyeOff size={20} color={COLORS.textTertiary} />
    : <Eye size={20} color={COLORS.textTertiary} />;

  const confirmEyeIcon = showConfirm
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
            paddingTop: insets.top + 32,
            paddingHorizontal: 24,
          }}
        >
          <Animated.View style={{ opacity: headerOpacity, transform: [{ translateY: headerY }] }}>
            {/* Back button */}
            <AnimatedPressable
              onPress={handleBack}
              style={{
                width: 44,
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: -8,
              }}
            >
              <ArrowLeft size={22} color={COLORS.text} />
            </AnimatedPressable>

            {/* Title + subtitle */}
            <Text
              style={{
                fontSize: 30,
                fontFamily: 'SpaceGrotesk_700Bold',
                color: COLORS.text,
                letterSpacing: -0.5,
                marginTop: 24,
              }}
            >
              Create account
            </Text>
            <Text
              style={{
                fontSize: 15,
                fontFamily: 'SpaceGrotesk_400Regular',
                color: COLORS.textSecondary,
                marginTop: 6,
              }}
            >
              Join Zooma today
            </Text>
          </Animated.View>
        </View>

        {/* Form section */}
        <View style={{ marginTop: 32, paddingHorizontal: 24 }}>
          {/* Full name */}
          <Animated.View style={{ opacity: field1Opacity, transform: [{ translateY: field1Y }] }}>
            <Text style={labelStyle}>Full name</Text>
            <TextInput
              value={name}
              onChangeText={val => {
                setName(val);
                if (errors.name) clearError('name');
              }}
              onFocus={() => setFocusedField('name', true)}
              onBlur={() => setFocusedField('name', false)}
              placeholder="Jordan Davis"
              placeholderTextColor={COLORS.textTertiary}
              autoCapitalize="words"
              style={baseInputStyle('name')}
            />
            {errors.name ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {errors.name}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Email */}
          <Animated.View style={{ opacity: field2Opacity, transform: [{ translateY: field2Y }] }}>
            <Text style={labelStyle}>Email</Text>
            <TextInput
              value={email}
              onChangeText={val => {
                setEmail(val);
                if (errors.email) clearError('email');
              }}
              onFocus={() => setFocusedField('email', true)}
              onBlur={() => setFocusedField('email', false)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textTertiary}
              style={baseInputStyle('email')}
            />
            {errors.email ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {errors.email}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Password */}
          <Animated.View style={{ opacity: field3Opacity, transform: [{ translateY: field3Y }] }}>
            <Text style={labelStyle}>Password</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                value={password}
                onChangeText={val => {
                  setPassword(val);
                  if (errors.password) clearError('password');
                }}
                onFocus={() => setFocusedField('password', true)}
                onBlur={() => setFocusedField('password', false)}
                secureTextEntry={!showPassword}
                placeholder="Min. 8 characters"
                placeholderTextColor={COLORS.textTertiary}
                style={{ ...baseInputStyle('password'), paddingRight: 52 }}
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
                {passwordEyeIcon}
              </AnimatedPressable>
            </View>
            {errors.password ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {errors.password}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Confirm password */}
          <Animated.View style={{ opacity: field4Opacity, transform: [{ translateY: field4Y }] }}>
            <Text style={labelStyle}>Confirm password</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                value={confirmPassword}
                onChangeText={val => {
                  setConfirmPassword(val);
                  if (errors.confirmPassword) clearError('confirmPassword');
                }}
                onFocus={() => setFocusedField('confirmPassword', true)}
                onBlur={() => setFocusedField('confirmPassword', false)}
                secureTextEntry={!showConfirm}
                placeholder="Repeat your password"
                placeholderTextColor={COLORS.textTertiary}
                style={{ ...baseInputStyle('confirmPassword'), paddingRight: 52 }}
              />
              <AnimatedPressable
                onPress={handleToggleConfirm}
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
                {confirmEyeIcon}
              </AnimatedPressable>
            </View>
            {errors.confirmPassword ? (
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: 'SpaceGrotesk_400Regular',
                  color: COLORS.danger,
                  marginTop: 6,
                  marginBottom: 4,
                }}
              >
                {errors.confirmPassword}
              </Text>
            ) : (
              <View style={{ height: 16 }} />
            )}
          </Animated.View>

          {/* Create account button + login link */}
          <Animated.View style={{ opacity: btnOpacity, transform: [{ translateY: btnY }] }}>
            <AnimatedPressable
              onPress={handleCreate}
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
                {loading ? 'Creating account...' : 'Create account'}
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleBack}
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
                {'Already have an account? '}
                <Text
                  style={{
                    fontFamily: 'SpaceGrotesk_600SemiBold',
                    color: COLORS.primary,
                  }}
                >
                  Sign in
                </Text>
              </Text>
            </AnimatedPressable>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
