import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ScrollView, Modal, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { HotelInfoItem } from "@/types";

function InfoCard({ item, index, onPress }: { item: HotelInfoItem; index: number; onPress: () => void }) {
  const [focused, setFocused] = useState(false);

  if (item.imageUrl) {
    return (
      <Pressable
        style={[styles.imageCard, focused && styles.imageCardFocused]}
        onPress={onPress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        focusable
        hasTVPreferredFocus={index === 0}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.imageBrighten} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.75)"]}
          style={styles.imageGradient}
        />
        <View style={styles.imageOverlay}>
          <Text style={styles.imageTitle} numberOfLines={1}>{item.title}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={[styles.iconCircle, focused && styles.iconCircleFocused]}>
        <Text style={styles.cardIcon}>{item.icon || "ℹ️"}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.cardTitle, focused && styles.cardTitleFocused]} numberOfLines={1}>{item.title}</Text>
        <Text style={[styles.cardPreview, focused && styles.cardPreviewFocused]} numberOfLines={2}>{item.content}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.2)"} />
    </Pressable>
  );
}

function InfoModal({ item, onClose }: { item: HotelInfoItem | null; onClose: () => void }) {
  const [closeFocused, setCloseFocused] = useState(false);
  if (!item) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <View style={modal.header}>
            <Text style={modal.icon}>{item.icon || "ℹ️"}</Text>
            <Text style={modal.title}>{item.title}</Text>
            <Pressable
              focusable
              hasTVPreferredFocus
              onFocus={() => setCloseFocused(true)}
              onBlur={() => setCloseFocused(false)}
              onPress={onClose}
              style={[modal.closeBtn, closeFocused && modal.closeBtnFocused]}
            >
              <Ionicons name="close" size={16} color={closeFocused ? "#fff" : "rgba(255,255,255,0.6)"} />
            </Pressable>
          </View>
          <View style={modal.divider} />
          <ScrollView showsVerticalScrollIndicator={false}>
            {item.imageUrl ? (
              <View style={modal.imageWrap}>
                <Image source={{ uri: item.imageUrl }} style={modal.image} resizeMode="contain" />
                <View style={modal.imageBrighten} />
              </View>
            ) : null}
            <Text style={modal.content}>{item.content}</Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function HotelInfoScreen() {
  const { data, isLoading } = useContent();
  const items = data?.hotelInfo ?? [];
  const [selected, setSelected] = useState<HotelInfoItem | null>(null);

  const renderItem = useCallback(({ item, index }: { item: HotelInfoItem; index: number }) => (
    <InfoCard item={item} index={index} onPress={() => setSelected(item)} />
  ), []);

  return (
    <TVScreen title="Hotel Info" subtitle="Information & facilities">
      {isLoading ? (
        <View style={styles.center}><Text style={styles.loading}>Loading...</Text></View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="business-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Information</Text>
          <Text style={styles.emptyText}>Hotel information will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
      <InfoModal item={selected} onClose={() => setSelected(null)} />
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
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 14,
  },
  cardFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.015 }],
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleFocused: { backgroundColor: "rgba(245,166,35,0.15)" },
  cardIcon: { fontSize: 22 },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff", marginBottom: 3 },
  cardTitleFocused: { color: Colors.ACCENT },
  cardPreview: { fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 18 },
  cardPreviewFocused: { color: "rgba(255,255,255,0.6)" },
  imageCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    height: 180,
    position: "relative",
  },
  imageCardFocused: { borderColor: Colors.ACCENT, transform: [{ scale: 1.015 }] },
  cardImage: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%" },
  imageBrighten: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.08)" },
  imageGradient: { position: "absolute", bottom: 0, left: 0, right: 0, height: 80 },
  imageOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 18, paddingVertical: 12 },
  imageTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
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
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { fontSize: 28 },
  title: { flex: 1, fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnFocused: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.06)", marginVertical: 16 },
  content: { fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 26, fontFamily: "Inter_400Regular" },
  imageWrap: { borderRadius: 12, overflow: "hidden", marginBottom: 16, position: "relative" },
  image: { width: "100%", height: 280 },
  imageBrighten: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(255,255,255,0.08)" },
});
