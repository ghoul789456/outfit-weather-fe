import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ ...Feather.font, ...Ionicons.font });
  if (!fontsLoaded && !fontError) return null;
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="backend-test" options={{ title: '后端接口联调' }} />
    </Stack>
  );
}
