import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { FlightInfo } from "@/types";

const STATUS_MAP: Record<string, { color: string; label: string }> = {
  "on-time": { color: "#22c55e", label: "ON TIME" },
  "delayed": { color: "#f59e0b", label: "DELAYED" },
  "cancelled": { color: "#ef4444", label: "CANCELLED" },
  "landed": { color: "#3b82f6", label: "LANDED" },
};

function FlightRow({ flight, index }: { flight: FlightInfo; index: number }) {
  const [focused, setFocused] = useState(false);
  const status = STATUS_MAP[flight.status] ?? { color: "rgba(255,255,255,0.4)", label: flight.status.toUpperCase() };

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={styles.leftCol}>
        <Text style={[styles.flightNo, focused && styles.flightNoFocused]}>{flight.flightNo}</Text>
        <Text style={styles.airline}>{flight.airline}</Text>
      </View>

      <View style={styles.routeCol}>
        <View style={styles.routeEndpoint}>
          <Text style={styles.timeLabel}>DEP</Text>
          <Text style={[styles.time, focused && styles.timeFocused]}>{flight.departureTime}</Text>
          <Text style={[styles.airport, focused && styles.airportFocused]}>{flight.origin}</Text>
        </View>

        <View style={styles.routeLine}>
          <View style={styles.lineDot} />
          <View style={styles.lineDash} />
          <Ionicons name="airplane" size={14} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.3)"} />
          <View style={styles.lineDash} />
          <View style={styles.lineDot} />
        </View>

        <View style={styles.routeEndpoint}>
          <Text style={styles.timeLabel}>ARR</Text>
          <Text style={[styles.time, focused && styles.timeFocused]}>{flight.arrivalTime}</Text>
          <Text style={[styles.airport, focused && styles.airportFocused]}>{flight.destination}</Text>
        </View>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: `${status.color}15`, borderColor: `${status.color}30` }]}>
        <View style={[styles.statusIndicator, { backgroundColor: status.color }]} />
        <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
      </View>
    </Pressable>
  );
}

export default function FlightsScreen() {
  const { data, isLoading } = useContent();
  const flights = data?.flights ?? [];

  const renderItem = useCallback(({ item, index }: { item: FlightInfo; index: number }) => (
    <FlightRow flight={item} index={index} />
  ), []);

  const dateStr = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <TVScreen title="Flight Info" subtitle={dateStr}>
      {isLoading ? (
        <View style={styles.center}><Text style={styles.loading}>Loading...</Text></View>
      ) : flights.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="airplane-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Flights</Text>
          <Text style={styles.emptyText}>Flight information will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={flights}
          keyExtractor={(f) => String(f.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loading: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, color: "rgba(255,255,255,0.4)" },
  list: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12, gap: 8 },
  card: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  cardFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.01 }],
  },
  leftCol: { width: 80 },
  flightNo: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  flightNoFocused: { color: Colors.ACCENT },
  airline: { fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: 2, fontFamily: "Inter_400Regular" },
  routeCol: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 },
  routeEndpoint: { alignItems: "center", minWidth: 50 },
  timeLabel: { fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 1, fontFamily: "Inter_600SemiBold" },
  time: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff", marginTop: 2 },
  timeFocused: { color: Colors.ACCENT },
  airport: { fontSize: 11, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.5)", marginTop: 1 },
  airportFocused: { color: "rgba(255,255,255,0.7)" },
  routeLine: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1, justifyContent: "center" },
  lineDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.2)" },
  lineDash: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.1)", maxWidth: 40 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
  },
  statusIndicator: { width: 5, height: 5, borderRadius: 2.5 },
  statusText: { fontSize: 9, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
});
