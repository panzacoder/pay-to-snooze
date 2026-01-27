import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="alarm/new"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="alarm/[id]"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="ringing/[id]"
        options={{
          presentation: 'fullScreenModal',
          gestureEnabled: false
        }}
      />
    </Stack>
  );
}
