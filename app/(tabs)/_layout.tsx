import { Stack } from "expo-router";

export default function TabLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: "#000" },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="live-tv" />
      <Stack.Screen name="vod" />
      <Stack.Screen name="radio" />
      <Stack.Screen name="hotel-info" />
      <Stack.Screen name="promotions" />
      <Stack.Screen name="room-service" />
      <Stack.Screen name="dining" />
      <Stack.Screen name="billing" />
      <Stack.Screen name="flights" />
      <Stack.Screen name="weather" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="tv-settings" />
    </Stack>
  );
}
