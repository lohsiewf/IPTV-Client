import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, Alert, Linking, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { RadioStation } from "@/types";

function RadioCard({ station, index }: { station: RadioStation; index: number }) {
  const [focused, setFocused] = useState(false);
  const handlePlay = async () => {
    if (!station.streamUrl) { Alert.alert("No stream", "This station has no stream URL."); return; }
    try {
      const ok = await Linking.canOpenURL(station.streamUrl);
      if (ok) { await Linking.openURL(station.streamUrl); }
      else { Alert.alert("Cannot play", "Install VLC or a media player to listen to this station."); }
    } catch { Alert.alert("Error", "Could not open the stream."); }
  };

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onPress={handlePlay}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={[styles.logoBox, focused && styles.logoBoxFocused]}>
        {station.logoUrl ? (
          <Image source={{ uri: station.logoUrl }} style={styles.logoImg} resizeMode="cover" />
        ) : (
          <Ionicons name="radio" size={22} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.4)"} />
        )}
      </View>

      <View style={styles.info}>
        <Text style={[styles.stationName, focused && styles.stationNameFocused]} numberOfLines={1}>{station.name}</Text>
        {station.genre && <Text style={[styles.genre, focused && styles.genreFocused]}>{station.genre}</Text>}
      </View>

      <View style={styles.eqBars}>
        {[12, 18, 10, 16, 8].map((h, i) => (
          <View
            key={i}
            style={[
              styles.eqBar,
              { height: focused ? h + 4 : h },
              focused && styles.eqBarFocused,
            ]}
          />
        ))}
      </View>

      <View style={[styles.playCircle, focused && styles.playCircleFocused]}>
        <Ionicons name="play" size={16} color={focused ? Colors.BG : "rgba(255,255,255,0.6)"} />
      </View>
    </Pressable>
  );
}

export default function RadioScreen() {
  const { data, isLoading } = useContent();
  const stations = data?.radioStations ?? [];
  const renderItem = useCallback(({ item, index }: { item: RadioStation; index: number }) => (
    <RadioCard station={item} index={index} />
  ), []);

  return (
    <TVScreen
      title="Radio"
      subtitle={stations.length > 0 ? `${stations.length} station${stations.length !== 1 ? "s" : ""} available` : undefined}
    >
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.ACCENT} /></View>
      ) : stations.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="radio-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Radio Stations</Text>
          <Text style={styles.emptyText}>Radio stations will appear here once configured.</Text>
        </View>
      ) : (
        <FlatList
          data={stations}
          keyExtractor={(s) => String(s.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", textAlign: "center" },
  list: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12, gap: 6 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 14,
  },
  cardFocused: {
    backgroundColor: "rgba(245,166,35,0.12)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.015 }],
  },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoBoxFocused: { backgroundColor: "rgba(255,255,255,0.1)" },
  logoImg: { width: 48, height: 48 },
  info: { flex: 1 },
  stationName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  stationNameFocused: { color: Colors.ACCENT },
  genre: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", marginTop: 2 },
  genreFocused: { color: "rgba(255,255,255,0.6)" },
  eqBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
    height: 22,
  },
  eqBar: {
    width: 3,
    borderRadius: 1.5,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  eqBarFocused: { backgroundColor: Colors.ACCENT },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  playCircleFocused: {
    backgroundColor: Colors.ACCENT,
  },
});
