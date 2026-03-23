import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { Promotion } from "@/types";

function PromoCard({ item, index }: { item: Promotion; index: number }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={styles.imageWrap}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImg} resizeMode="cover" />
        ) : (
          <View style={styles.cardImgPlaceholder}>
            <Ionicons name="pricetag" size={32} color="rgba(255,255,255,0.25)" />
          </View>
        )}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.imgGradient}
        />
      </View>

      <View style={styles.cardBody}>
        <Text style={[styles.cardTitle, focused && styles.cardTitleFocused]} numberOfLines={2}>{item.title}</Text>
        {item.description && (
          <Text style={[styles.cardDesc, focused && styles.cardDescFocused]} numberOfLines={3}>{item.description}</Text>
        )}
        {(item.validFrom || item.validTo) && (
          <View style={styles.validityRow}>
            <Ionicons name="calendar-outline" size={11} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.4)"} />
            <Text style={[styles.validity, focused && styles.validityFocused]}>
              {item.validFrom ?? "Now"} – {item.validTo ?? "Ongoing"}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function PromotionsScreen() {
  const { data, isLoading } = useContent();
  const promos = data?.promotions ?? [];
  const renderItem = useCallback(({ item, index }: { item: Promotion; index: number }) => (
    <PromoCard item={item} index={index} />
  ), []);

  return (
    <TVScreen
      title="Promotions"
      subtitle={promos.length > 0 ? `${promos.length} offer${promos.length !== 1 ? "s" : ""} available` : undefined}
    >
      {isLoading ? (
        <View style={styles.center}><Text style={styles.loading}>Loading...</Text></View>
      ) : promos.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="pricetag-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Promotions</Text>
          <Text style={styles.emptyText}>Check back soon for special offers.</Text>
        </View>
      ) : (
        <FlatList
          data={promos}
          keyExtractor={(p) => String(p.id)}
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
  list: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12, gap: 12 },
  card: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    flexDirection: "row",
    overflow: "hidden",
  },
  cardFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.01 }],
  },
  imageWrap: {
    width: 160,
    position: "relative",
  },
  cardImg: { width: "100%", height: "100%", minHeight: 120 },
  cardImgPlaceholder: {
    width: "100%",
    minHeight: 120,
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },
  imgGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  cardBody: { flex: 1, padding: 18, gap: 6, justifyContent: "center" },
  cardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: "#fff" },
  cardTitleFocused: { color: Colors.ACCENT },
  cardDesc: { fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 20, fontFamily: "Inter_400Regular" },
  cardDescFocused: { color: "rgba(255,255,255,0.7)" },
  validityRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  validity: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "Inter_500Medium" },
  validityFocused: { color: Colors.ACCENT },
});
