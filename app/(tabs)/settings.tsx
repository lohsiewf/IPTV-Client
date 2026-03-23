import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { TVButton } from "@/components/TVButton";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAuth } from "@/context/auth";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";

function TVRow({
  icon,
  label,
  onPress,
  hasTVPreferredFocus,
  loading,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  hasTVPreferredFocus?: boolean;
  loading?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[styles.actionRow, focused && styles.actionRowFocused]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={hasTVPreferredFocus}
    >
      <View style={[styles.actionIcon, focused && styles.actionIconFocused]}>
        {loading ? (
          <ActivityIndicator size="small" color={focused ? "#fff" : Colors.ACCENT} />
        ) : (
          <Ionicons name={icon as any} size={18} color={focused ? "#fff" : Colors.ACCENT} />
        )}
      </View>
      <Text style={[styles.actionLabel, focused && styles.actionLabelFocused]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={focused ? Colors.ACCENT : Colors.TEXT_SECONDARY} />
    </Pressable>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon as any} size={16} color={Colors.ACCENT} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { auth, logout } = useAuth();
  const { data, refetch } = useContent();
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await refetch();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={28} color={Colors.ACCENT} />
            </View>
            <View>
              <Text style={styles.username}>{auth?.username}</Text>
              <Text style={styles.role}>TV Account</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <InfoRow icon="bed-outline" label="Room" value={auth?.roomName} />
          <InfoRow icon="business-outline" label="Hotel" value={data?.hotelName ?? auth?.hotelName} />
          <InfoRow icon="globe-outline" label="Server" value={auth?.serverUrl} />
        </View>
      </View>

      {data && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Content</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="tv-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.statNum}>{data.channels.length}</Text>
              <Text style={styles.statLbl}>Channels</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="film-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.statNum}>{data.vodItems.length}</Text>
              <Text style={styles.statLbl}>Movies</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="restaurant-outline" size={22} color={Colors.ACCENT} />
              <Text style={styles.statNum}>{data.hotelServices.length}</Text>
              <Text style={styles.statLbl}>Services</Text>
            </View>
          </View>
        </View>
      )}

      {(data?.welcomeMessage || auth?.welcomeMessage) && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Welcome Message</Text>
          <View style={styles.card}>
            <Text style={styles.welcomeText}>
              {data?.welcomeMessage ?? auth?.welcomeMessage}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Actions</Text>
        <View style={styles.card}>
          <TVRow
            icon="sync-outline"
            label="Sync Content"
            onPress={handleSync}
            loading={syncing}
            hasTVPreferredFocus
          />
        </View>
      </View>

      <TVButton style={styles.logoutBtn} focusedStyle={styles.logoutBtnFocused} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color={Colors.ERROR} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TVButton>

      <Text style={styles.version}>Hooray IPTV Client v1.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.BG },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.TEXT, marginBottom: 24, paddingTop: 16 },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.TEXT_SECONDARY,
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10, marginLeft: 4,
  },
  card: { backgroundColor: Colors.SURFACE, borderRadius: 16, borderWidth: 1, borderColor: Colors.BORDER, overflow: "hidden" },
  avatarRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  avatar: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.SURFACE2,
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: `${Colors.ACCENT}40`,
  },
  username: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.TEXT },
  role: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.BORDER },
  infoRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingVertical: 12, paddingHorizontal: 16,
    borderTopWidth: 1, borderTopColor: Colors.BORDER,
  },
  infoIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: `${Colors.ACCENT}15`, alignItems: "center", justifyContent: "center",
  },
  infoLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY },
  infoValue: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.TEXT, marginTop: 1 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1, backgroundColor: Colors.SURFACE, borderRadius: 14, padding: 16,
    alignItems: "center", gap: 6, borderWidth: 1, borderColor: Colors.BORDER,
  },
  statNum: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.TEXT },
  statLbl: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY },
  welcomeText: { padding: 16, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.TEXT, lineHeight: 22 },
  actionRow: {
    flexDirection: "row", alignItems: "center", gap: 12, padding: 16,
    borderWidth: 2, borderColor: "transparent",
  },
  actionRowFocused: {
    backgroundColor: Colors.SURFACE2,
    borderColor: Colors.ACCENT,
    borderRadius: 12,
  },
  actionIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: `${Colors.ACCENT}15`, alignItems: "center", justifyContent: "center",
  },
  actionIconFocused: { backgroundColor: Colors.ACCENT },
  actionLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium", color: Colors.TEXT },
  actionLabelFocused: { color: Colors.ACCENT, fontFamily: "Inter_600SemiBold" },
  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    backgroundColor: `${Colors.ERROR}15`, borderRadius: 14, height: 50, marginTop: 4,
    borderWidth: 2, borderColor: `${Colors.ERROR}30`,
  },
  logoutBtnFocused: { borderColor: Colors.ERROR, backgroundColor: `${Colors.ERROR}25`, transform: [{ scale: 1.02 }] },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.ERROR },
  version: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY, marginTop: 20 },
});
