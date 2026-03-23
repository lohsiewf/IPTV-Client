import React, { useState } from "react";
import {
  View, Text, Pressable, StyleSheet, ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/context/auth";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import { TVButton } from "@/components/TVButton";

function TVRow({ icon, label, onPress, hasTVPreferredFocus, loading }: { icon: string; label: string; onPress: () => void; hasTVPreferredFocus?: boolean; loading?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable style={[styles.actionRow, focused && styles.actionRowFocused]} onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} focusable hasTVPreferredFocus={hasTVPreferredFocus}>
      <View style={[styles.actionIcon, focused && styles.actionIconFocused]}>
        {loading ? <ActivityIndicator size="small" color={focused ? "#fff" : Colors.ACCENT} /> : <Ionicons name={icon as never} size={18} color={focused ? "#fff" : Colors.ACCENT} />}
      </View>
      <Text style={[styles.actionLabel, focused && styles.actionLabelFocused]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.2)"} />
    </Pressable>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}><Ionicons name={icon as never} size={14} color={Colors.ACCENT} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

export default function TvSettingsScreen() {
  const { auth, logout } = useAuth();
  const { data, refetch } = useContent();
  const [syncing, setSyncing] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

  const handleSync = async () => { setSyncing(true); try { await refetch(); } finally { setSyncing(false); } };
  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: async () => { await logout(); router.replace("/login"); } },
    ]);
  };

  return (
    <View style={styles.fill}>
      <LinearGradient
        colors={["rgba(15,18,32,0.98)", "rgba(7,9,15,0.95)"]}
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable focusable onFocus={() => setBackFocused(true)} onBlur={() => setBackFocused(false)} onPress={() => router.back()} style={[styles.backBtn, backFocused && styles.backBtnFocused]}>
            <Ionicons name="chevron-back" size={20} color={backFocused ? "#fff" : "rgba(255,255,255,0.7)"} />
          </Pressable>
          <View>
            <Text style={styles.screenTitle}>Settings</Text>
            <Text style={styles.screenSubtitle}>Account & preferences</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          <View style={styles.card}>
            <View style={styles.avatarRow}>
              <View style={styles.avatar}><Ionicons name="person" size={24} color={Colors.ACCENT} /></View>
              <View>
                <Text style={styles.username}>{auth?.username}</Text>
                <Text style={styles.role}>TV Account</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <InfoRow icon="bed-outline" label="Room" value={auth?.roomName} />
            <InfoRow icon="business-outline" label="Hotel" value={data?.hotelName ?? auth?.hotelName} />
            <InfoRow icon="location-outline" label="Location" value={auth?.hotelLocation ?? data?.hotelLocation} />
            <InfoRow icon="globe-outline" label="Server" value={auth?.serverUrl} />
          </View>
        </View>

        {data && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Content</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}><Ionicons name="tv-outline" size={20} color={Colors.ACCENT} /><Text style={styles.statNum}>{data.channels.length}</Text><Text style={styles.statLbl}>Channels</Text></View>
              <View style={styles.statCard}><Ionicons name="film-outline" size={20} color={Colors.ACCENT} /><Text style={styles.statNum}>{data.vodItems.length}</Text><Text style={styles.statLbl}>Movies</Text></View>
              <View style={styles.statCard}><Ionicons name="radio-outline" size={20} color={Colors.ACCENT} /><Text style={styles.statNum}>{data.radioStations?.length ?? 0}</Text><Text style={styles.statLbl}>Radio</Text></View>
              <View style={styles.statCard}><Ionicons name="restaurant-outline" size={20} color={Colors.ACCENT} /><Text style={styles.statNum}>{data.hotelServices.length}</Text><Text style={styles.statLbl}>Services</Text></View>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Actions</Text>
          <View style={styles.card}>
            <TVRow icon="sync-outline" label="Sync Content" onPress={handleSync} loading={syncing} hasTVPreferredFocus />
          </View>
        </View>

        <TVButton style={styles.logoutBtn} focusedStyle={styles.logoutBtnFocused} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={18} color={Colors.ERROR} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TVButton>

        <Text style={styles.version}>Hooray IPTV Client v1.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: Colors.BG },
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 18,
    paddingBottom: 14,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
  },
  backBtnFocused: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT, transform: [{ scale: 1.08 }] },
  screenTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.3 },
  screenSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", marginTop: 2 },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.35)",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },
  avatarRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(245,166,35,0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(245,166,35,0.2)",
  },
  username: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  role: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", marginTop: 2 },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.06)" },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.04)",
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(245,166,35,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.35)" },
  infoValue: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#fff", marginTop: 1 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  statNum: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  statLbl: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.35)" },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  actionRowFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    borderRadius: 12,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(245,166,35,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionIconFocused: { backgroundColor: Colors.ACCENT },
  actionLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium", color: "#fff" },
  actionLabelFocused: { color: Colors.ACCENT, fontFamily: "Inter_600SemiBold" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 14,
    height: 48,
    marginTop: 4,
    borderWidth: 1.5,
    borderColor: "rgba(239,68,68,0.15)",
  },
  logoutBtnFocused: { borderColor: Colors.ERROR, backgroundColor: "rgba(239,68,68,0.15)", transform: [{ scale: 1.02 }] },
  logoutText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.ERROR },
  version: { textAlign: "center", fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.2)", marginTop: 20 },
});
