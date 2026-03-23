import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { TVButton } from "@/components/TVButton";
import { VideoPlayerModal } from "@/components/VideoPlayerModal";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { VodItem } from "@/types";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48 - 10) / 2;

function CategoryChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[styles.catChip, active && styles.catChipActive, focused && styles.catChipFocused]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
    >
      <Text style={[styles.catChipText, (active || focused) && styles.catChipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function VodCard({
  item,
  hasTVPreferredFocus,
  onPlay,
}: {
  item: VodItem;
  hasTVPreferredFocus?: boolean;
  onPlay: (item: VodItem) => void;
}) {
  const [focused, setFocused] = useState(false);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <Pressable
      style={[styles.vodCard, { width: CARD_WIDTH }, focused && styles.vodCardFocused]}
      onPress={() => onPlay(item)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={hasTVPreferredFocus}
    >
      <View style={styles.thumb}>
        {item.thumbnailUrl ? (
          <Image source={{ uri: item.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <Ionicons name="film" size={36} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.3)"} />
        )}
        <View style={[styles.playOverlay, focused && styles.playOverlayFocused]}>
          <View style={[styles.playCircle, focused && styles.playCircleFocused]}>
            <Ionicons name="play" size={16} color="#fff" />
          </View>
        </View>
        {item.year && (
          <View style={styles.yearBadge}>
            <Text style={styles.yearText}>{item.year}</Text>
          </View>
        )}
      </View>

      <View style={styles.vodMeta}>
        <Text style={[styles.vodTitle, focused && styles.vodTitleFocused]} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.vodTags}>
          {item.category && (
            <View style={styles.catTag}>
              <Text style={styles.catText} numberOfLines={1}>{item.category}</Text>
            </View>
          )}
          {formatDuration(item.duration) && (
            <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default function VodScreen() {
  const { data, isLoading, isError, refetch } = useContent();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [playing, setPlaying] = useState<VodItem | null>(null);

  const vodItems = data?.vodItems ?? [];
  const categories = ["All", ...Array.from(new Set(vodItems.map((v) => v.category).filter(Boolean) as string[]))];
  const filtered = selectedCategory === "All" ? vodItems : vodItems.filter((v) => v.category === selectedCategory);

  const handlePlay = useCallback((item: VodItem) => {
    if (item.videoUrl) setPlaying(item);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: VodItem; index: number }) => (
      <VodCard item={item} hasTVPreferredFocus={index === 0} onPlay={handlePlay} />
    ),
    [handlePlay]
  );

  return (
    <>
      <TVScreen
        title="Movies & Series"
        subtitle={`${filtered.length} title${filtered.length !== 1 ? "s" : ""}`}
      >
        {categories.length > 1 && (
          <View style={styles.catRow}>
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(c) => c}
              contentContainerStyle={styles.catList}
              renderItem={({ item: cat }) => (
                <CategoryChip label={cat} active={selectedCategory === cat} onPress={() => setSelectedCategory(cat)} />
              )}
            />
          </View>
        )}

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.ACCENT} />
          </View>
        ) : isError ? (
          <View style={styles.center}>
            <Ionicons name="cloud-offline-outline" size={48} color="rgba(255,255,255,0.3)" />
            <Text style={styles.emptyTitle}>Connection Error</Text>
            <TVButton style={styles.retryBtn} focusedStyle={styles.retryBtnFocused} onPress={() => refetch()} hasTVPreferredFocus>
              <Text style={styles.retryText}>Retry</Text>
            </TVButton>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="film-outline" size={48} color="rgba(255,255,255,0.3)" />
            <Text style={styles.emptyTitle}>No Content</Text>
            <Text style={styles.emptyText}>Add VOD content from the admin console.</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={renderItem}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          />
        )}
      </TVScreen>

      {playing && (
        <VideoPlayerModal
          visible
          title={playing.title}
          uri={playing.videoUrl ?? ""}
          onClose={() => setPlaying(null)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  catRow: { paddingTop: 4 },
  catList: { paddingHorizontal: 24, paddingVertical: 10, gap: 8 },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.08)",
  },
  catChipActive: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT },
  catChipFocused: { borderColor: Colors.ACCENT, backgroundColor: "rgba(245,166,35,0.2)" },
  catChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.5)" },
  catChipTextActive: { color: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", textAlign: "center" },
  retryBtn: { backgroundColor: Colors.ACCENT, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
  retryBtnFocused: { borderWidth: 2, borderColor: "#fff", transform: [{ scale: 1.05 }] },
  retryText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  grid: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 4 },
  row: { gap: 10, marginBottom: 14 },
  vodCard: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
  },
  vodCardFocused: { borderColor: Colors.ACCENT, transform: [{ scale: 1.04 }] },
  thumb: {
    width: "100%",
    height: CARD_WIDTH * 1.4,
    backgroundColor: "rgba(255,255,255,0.02)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  playOverlayFocused: { backgroundColor: "rgba(0,0,0,0.1)" },
  playCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.6)",
  },
  playCircleFocused: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT },
  yearBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  yearText: { color: "#fff", fontSize: 11, fontFamily: "Inter_500Medium" },
  vodMeta: { padding: 10 },
  vodTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff", marginBottom: 6 },
  vodTitleFocused: { color: Colors.ACCENT },
  vodTags: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  catTag: {
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    maxWidth: 100,
  },
  catText: { fontSize: 10, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.4)" },
  durationText: { fontSize: 10, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.35)" },
});
