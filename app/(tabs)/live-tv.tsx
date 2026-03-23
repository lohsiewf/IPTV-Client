import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { TVButton } from "@/components/TVButton";
import { VideoPlayerModal } from "@/components/VideoPlayerModal";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { Channel } from "@/types";

function ChannelCard({
  channel,
  index,
  onPlay,
}: {
  channel: Channel;
  index: number;
  onPlay: (ch: Channel) => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onPress={() => onPlay(channel)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={[styles.chNumBadge, focused && styles.chNumBadgeFocused]}>
        <Text style={[styles.chNumText, focused && styles.chNumTextFocused]}>{index + 1}</Text>
      </View>

      <View style={[styles.logoBox, focused && styles.logoBoxFocused]}>
        {channel.logoUrl ? (
          <Image source={{ uri: channel.logoUrl }} style={styles.logoImg} resizeMode="contain" />
        ) : (
          <Ionicons name="tv" size={26} color={focused ? Colors.ACCENT : "rgba(255,255,255,0.4)"} />
        )}
      </View>

      <View style={styles.info}>
        <Text style={[styles.chName, focused && styles.chNameFocused]} numberOfLines={1}>
          {channel.name}
        </Text>
        {channel.category && (
          <Text style={[styles.chCat, focused && styles.chCatFocused]} numberOfLines={1}>
            {channel.category}
          </Text>
        )}
      </View>

      <View style={[styles.playCircle, focused && styles.playCircleFocused]}>
        <Ionicons name="play" size={16} color={focused ? Colors.BG : "rgba(255,255,255,0.6)"} />
      </View>
    </Pressable>
  );
}

export default function LiveTVScreen() {
  const { data, isLoading, isError, refetch } = useContent();
  const channels = data?.channels ?? [];
  const [playing, setPlaying] = useState<Channel | null>(null);

  const handlePlay = useCallback((ch: Channel) => {
    if (ch.streamUrl) setPlaying(ch);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Channel; index: number }) => (
      <ChannelCard channel={item} index={index} onPlay={handlePlay} />
    ),
    [handlePlay]
  );

  return (
    <>
      <TVScreen
        title="Live TV"
        subtitle={channels.length > 0 ? `${channels.length} channel${channels.length !== 1 ? "s" : ""} available` : undefined}
      >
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
        ) : channels.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="tv-outline" size={48} color="rgba(255,255,255,0.3)" />
            <Text style={styles.emptyTitle}>No Channels</Text>
            <Text style={styles.emptyText}>Channels will appear here once configured.</Text>
          </View>
        ) : (
          <FlatList
            data={channels}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </TVScreen>

      {playing && (
        <VideoPlayerModal
          visible
          title={playing.name}
          uri={playing.streamUrl}
          onClose={() => setPlaying(null)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", textAlign: "center" },
  retryBtn: {
    backgroundColor: Colors.ACCENT,
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  retryBtnFocused: { backgroundColor: "#fff", transform: [{ scale: 1.05 }] },
  retryText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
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
  chNumBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  chNumBadgeFocused: { backgroundColor: "rgba(245,166,35,0.2)" },
  chNumText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.4)" },
  chNumTextFocused: { color: Colors.ACCENT },
  logoBox: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoBoxFocused: { backgroundColor: "rgba(255,255,255,0.1)" },
  logoImg: { width: 44, height: 44 },
  info: { flex: 1 },
  chName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  chNameFocused: { color: Colors.ACCENT },
  chCat: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.4)", marginTop: 2 },
  chCatFocused: { color: "rgba(255,255,255,0.6)" },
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
