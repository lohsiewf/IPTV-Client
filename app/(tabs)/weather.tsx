import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { TVButton } from "@/components/TVButton";
import { useAuth } from "@/context/auth";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";

interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  emoji: string;
  city: string;
}

const WMO_CODES: Record<number, { desc: string; emoji: string }> = {
  0: { desc: "Clear sky", emoji: "☀️" },
  1: { desc: "Mainly clear", emoji: "🌤️" },
  2: { desc: "Partly cloudy", emoji: "⛅" },
  3: { desc: "Overcast", emoji: "☁️" },
  45: { desc: "Fog", emoji: "🌫️" },
  48: { desc: "Icy fog", emoji: "🌫️" },
  51: { desc: "Light drizzle", emoji: "🌦️" },
  61: { desc: "Rain", emoji: "🌧️" },
  71: { desc: "Snow", emoji: "🌨️" },
  80: { desc: "Rain showers", emoji: "🌧️" },
  95: { desc: "Thunderstorm", emoji: "⛈️" },
};

async function fetchWeather(location: string): Promise<WeatherData> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
  );
  const geoData = (await geoRes.json()) as { results?: Array<{ latitude: number; longitude: number; name: string }> };
  if (!geoData.results?.length) throw new Error(`Location "${location}" not found`);
  const { latitude, longitude, name } = geoData.results[0];

  const wxRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weathercode&temperature_unit=celsius&wind_speed_unit=kmh`
  );
  const wxData = (await wxRes.json()) as {
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      wind_speed_10m: number;
      weathercode: number;
    };
  };
  const c = wxData.current;
  const wmo = WMO_CODES[c.weathercode] ?? { desc: "Unknown", emoji: "🌡️" };
  return {
    temperature: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    humidity: c.relative_humidity_2m,
    windSpeed: Math.round(c.wind_speed_10m),
    description: wmo.desc,
    emoji: wmo.emoji,
    city: name,
  };
}

export default function WeatherScreen() {
  const { auth } = useAuth();
  const { data: contentData } = useContent();
  const location = auth?.hotelLocation ?? contentData?.hotelLocation ?? "";

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!location) { setLoading(false); setError("No location set. Update the hotel location in System Settings."); return; }
    setLoading(true);
    setError(null);
    try {
      const w = await fetchWeather(location);
      setWeather(w);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load weather");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [location]);

  return (
    <TVScreen title="Weather" subtitle={weather?.city ?? location} scrollable>
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.ACCENT} /></View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>Weather Unavailable</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TVButton style={styles.retryBtn} focusedStyle={styles.retryBtnFocused} onPress={load} hasTVPreferredFocus>
            <Text style={styles.retryText}>Retry</Text>
          </TVButton>
        </View>
      ) : weather ? (
        <View style={styles.content}>
          <View style={styles.mainCard}>
            <Text style={styles.weatherEmoji}>{weather.emoji}</Text>
            <Text style={styles.cityName}>{weather.city}</Text>
            <Text style={styles.tempLarge}>{weather.temperature}°C</Text>
            <Text style={styles.description}>{weather.description}</Text>
            <Text style={styles.feelsLike}>Feels like {weather.feelsLike}°C</Text>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailCard}>
              <Ionicons name="water-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.detailValue}>{weather.humidity}%</Text>
              <Text style={styles.detailLabel}>Humidity</Text>
            </View>
            <View style={styles.detailCard}>
              <Ionicons name="flag-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.detailValue}>{weather.windSpeed}</Text>
              <Text style={styles.detailLabel}>km/h Wind</Text>
            </View>
            <View style={styles.detailCard}>
              <Ionicons name="thermometer-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.detailValue}>{weather.temperature}°</Text>
              <Text style={styles.detailLabel}>Temperature</Text>
            </View>
          </View>

          <TVButton style={styles.refreshBtn} focusedStyle={styles.refreshBtnFocused} onPress={load}>
            <Ionicons name="refresh-outline" size={16} color="rgba(255,255,255,0.5)" />
            <Text style={styles.refreshText}>Refresh</Text>
          </TVButton>
        </View>
      ) : null}
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, minHeight: 300, alignItems: "center", justifyContent: "center", gap: 14 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  errorText: { fontSize: 13, color: "rgba(255,255,255,0.4)", textAlign: "center", maxWidth: 400 },
  retryBtn: { backgroundColor: Colors.ACCENT, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
  retryBtnFocused: { borderWidth: 2, borderColor: "#fff", transform: [{ scale: 1.05 }] },
  retryText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  content: { padding: 24, gap: 20 },
  mainCard: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  weatherEmoji: { fontSize: 72 },
  cityName: { fontSize: 18, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.5)" },
  tempLarge: { fontSize: 68, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 76 },
  description: { fontSize: 20, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular" },
  feelsLike: { fontSize: 14, color: "rgba(255,255,255,0.35)" },
  detailsRow: { flexDirection: "row", gap: 12 },
  detailCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  detailValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  detailLabel: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "Inter_500Medium" },
  refreshBtn: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.08)",
  },
  refreshBtnFocused: { borderColor: Colors.ACCENT, backgroundColor: "rgba(245,166,35,0.1)" },
  refreshText: { color: "rgba(255,255,255,0.5)", fontSize: 13, fontFamily: "Inter_500Medium" },
});
