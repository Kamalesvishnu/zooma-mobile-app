import 'react-native-reanimated';
import React, { useEffect } from 'react';
import { Stack, useSegments, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SystemBars } from 'react-native-edge-to-edge';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { DiagramProvider } from '@/contexts/DiagramContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { COLORS } from '@/constants/ZoomaColors';
import { authClient } from '@/utils/authClient';

const DevErrorBoundary = __DEV__
  ? ErrorBoundary
  : ({ children }: { children: React.ReactNode }) => <>{children}</>;

SplashScreen.preventAutoHideAsync();

const DARK_THEME = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.text,
    border: COLORS.border,
    notification: COLORS.danger,
  },
};

const HEADER_OPTIONS = {
  headerStyle: { backgroundColor: COLORS.background },
  headerTintColor: COLORS.text,
  headerTitleStyle: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    color: COLORS.text,
  },
  headerShadowVisible: false,
} as const;

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!loaded || isPending) return;

    const group = segments[0];
    const inAuthGroup = group === '(tabs)' || group === 'category' || group === 'idea-input' || group === 'diagram-output' || group === 'edit-panel';

    if (!session && inAuthGroup) {
      console.log('[RootLayout] Redirecting unauthenticated user to /login');
      router.replace('/login');
    } else if (session && (group === 'login' || group === 'signup' || group === 'index' || !group)) {
      console.log('[RootLayout] Redirecting authenticated user to home tab');
      router.replace('/(tabs)/(home)');
    }
  }, [session, isPending, loaded, segments]);

  useEffect(() => {
    if (loaded && !isPending) {
      console.log('[RootLayout] Font & Auth loading complete, hiding splash screen');
      SplashScreen.hideAsync();
    }
  }, [loaded, isPending]);

  if (!loaded || isPending) return null;

  return (
    <DevErrorBoundary>
      <StatusBar style="light" animated />
      <ThemeProvider value={DARK_THEME}>
        <SafeAreaProvider>
          <DiagramProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <Stack
                screenOptions={{
                  ...HEADER_OPTIONS,
                  contentStyle: { backgroundColor: COLORS.background },
                }}
              >
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="signup" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="category"
                  options={{ ...HEADER_OPTIONS, title: 'Choose type' }}
                />
                <Stack.Screen
                  name="idea-input"
                  options={{ ...HEADER_OPTIONS }}
                />
                <Stack.Screen
                  name="diagram-output"
                  options={{ ...HEADER_OPTIONS }}
                />
                <Stack.Screen
                  name="edit-panel"
                  options={{
                    presentation: 'formSheet',
                    sheetGrabberVisible: true,
                    sheetAllowedDetents: [0.5, 0.85],
                    headerShown: false,
                  }}
                />
              </Stack>
              <SystemBars style="light" />
            </GestureHandlerRootView>
          </DiagramProvider>
        </SafeAreaProvider>
      </ThemeProvider>
    </DevErrorBoundary>
  );
}
