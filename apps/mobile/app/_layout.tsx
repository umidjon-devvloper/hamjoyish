import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Splash } from '@/components/Splash';
import { AuthProvider, useAuth } from '@/lib/auth';
import { PrefsProvider, usePrefs } from '@/lib/prefs';
import { SavedProvider } from '@/lib/saved';
import { colors } from '@/lib/theme';
import { View } from 'react-native';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

function AuthGate() {
  const { isAuthenticated, isHydrated } = useAuth();
  const { prefs, isHydrated: prefsReady } = usePrefs();
  const segments = useSegments();
  const router = useRouter();
  const [minDelay, setMinDelay] = useState(true);
  const ready = isHydrated && prefsReady;

  useEffect(() => {
    const t = setTimeout(() => setMinDelay(false), 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const inAuthGroup = segments[0] === '(auth)';
    const onInterests = segments[0] === 'interests';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace(prefs.interests ? '/(tabs)' : '/interests');
    } else if (isAuthenticated && !prefs.interests && !onInterests) {
      router.replace('/interests');
    }
  }, [isAuthenticated, ready, prefs.interests, segments, router]);

  return !ready || minDelay ? <Splash /> : null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PrefsProvider>
            <SavedProvider>
              <StatusBar style="dark" />
              <View style={{ flex: 1, backgroundColor: colors.ground }}>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.ground },
                  }}
                >
                  <Stack.Screen name="post" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="booking/[id]" options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }} />
                  <Stack.Screen name="apply/[id]" options={{ presentation: 'transparentModal', animation: 'slide_from_bottom' }} />
                </Stack>
                <AuthGate />
              </View>
            </SavedProvider>
          </PrefsProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
