import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Modal, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { Message } from "@/types";

function MessageRow({ msg, index, onPress }: { msg: Message; index: number; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[styles.row, focused && styles.rowFocused, !msg.read && styles.rowUnread]}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={onPress}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={[styles.iconCircle, !msg.read && styles.iconCircleUnread]}>
        <Ionicons
          name={msg.read ? "mail-open-outline" : "mail-unread-outline"}
          size={16}
          color={!msg.read ? Colors.ACCENT : "rgba(255,255,255,0.35)"}
        />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, focused && styles.rowTitleFocused, !msg.read && styles.unreadText]} numberOfLines={1}>{msg.title}</Text>
        <Text style={[styles.rowPreview, focused && styles.rowPreviewFocused]} numberOfLines={1}>{msg.content}</Text>
      </View>
      {msg.sentAt && (
        <Text style={[styles.time, focused && styles.timeFocused]}>
          {new Date(msg.sentAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </Text>
      )}
      <Ionicons name="chevron-forward" size={16} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.2)"} />
    </Pressable>
  );
}

function MessageModal({ msg, onClose }: { msg: Message | null; onClose: () => void }) {
  const [closeFocused, setCloseFocused] = useState(false);
  if (!msg) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <View style={modal.header}>
            <View style={{ flex: 1 }}>
              <Text style={modal.title}>{msg.title}</Text>
              {msg.sentAt && <Text style={modal.date}>{new Date(msg.sentAt).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</Text>}
            </View>
            <Pressable
              focusable
              hasTVPreferredFocus
              onFocus={() => setCloseFocused(true)}
              onBlur={() => setCloseFocused(false)}
              onPress={onClose}
              style={[modal.closeBtn, closeFocused && modal.closeBtnFocused]}
            >
              <Ionicons name="close" size={16} color={closeFocused ? "#fff" : "rgba(255,255,255,0.6)"} />
              <Text style={[modal.closeTxt, closeFocused && modal.closeTxtFocused]}>Close</Text>
            </Pressable>
          </View>
          <View style={modal.divider} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={modal.content}>{msg.content}</Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function MessagesScreen() {
  const { data, isLoading } = useContent();
  const msgs = data?.messages ?? [];
  const [selected, setSelected] = useState<Message | null>(null);
  const unreadCount = msgs.filter(m => !m.read).length;

  const renderItem = useCallback(({ item, index }: { item: Message; index: number }) => (
    <MessageRow msg={item} index={index} onPress={() => setSelected(item)} />
  ), []);

  return (
    <TVScreen
      title="Messages"
      subtitle={unreadCount > 0 ? `${unreadCount} unread message${unreadCount !== 1 ? "s" : ""}` : `${msgs.length} message${msgs.length !== 1 ? "s" : ""}`}
    >
      {isLoading ? (
        <View style={styles.center}><Text style={styles.loading}>Loading...</Text></View>
      ) : msgs.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="mail-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Messages</Text>
          <Text style={styles.emptyText}>Messages from hotel staff will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={msgs}
          keyExtractor={(m) => String(m.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
      <MessageModal msg={selected} onClose={() => setSelected(null)} />
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loading: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, color: "rgba(255,255,255,0.4)" },
  list: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12, gap: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 12,
  },
  rowFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.01 }],
  },
  rowUnread: { borderLeftColor: Colors.ACCENT, borderLeftWidth: 3 },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleUnread: { backgroundColor: "rgba(245,166,35,0.12)" },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#fff" },
  rowTitleFocused: { color: Colors.ACCENT },
  rowPreview: { fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2 },
  rowPreviewFocused: { color: "rgba(255,255,255,0.55)" },
  unreadText: { fontFamily: "Inter_700Bold" },
  time: { fontSize: 10, color: "rgba(255,255,255,0.3)", fontFamily: "Inter_500Medium" },
  timeFocused: { color: "rgba(255,255,255,0.5)" },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "center", alignItems: "center", padding: 32 },
  sheet: {
    backgroundColor: "rgba(22,26,46,0.98)",
    borderRadius: 20,
    padding: 28,
    width: "80%",
    maxWidth: 600,
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  date: { fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 4 },
  closeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
  },
  closeBtnFocused: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT },
  closeTxt: { color: "rgba(255,255,255,0.6)", fontSize: 13, fontFamily: "Inter_500Medium" },
  closeTxtFocused: { color: "#fff" },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.06)", marginVertical: 16 },
  content: { fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 26, fontFamily: "Inter_400Regular" },
});
