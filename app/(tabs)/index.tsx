import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Animated,
  Easing,
  ImageBackground,
  Image,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
  ScrollView,
  Alert,
  BackHandler,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useFocusEffect } from "expo-router";
import { useAuth } from "@/context/auth";
import { useContent } from "@/context/content";

const { width: SW, height: SH } = Dimensions.get("screen");

// TV-safe zone: keep content at least 5% from each edge
const PH = Math.round(SW * 0.05); // horizontal padding (~96px on 1080p)
const PV = Math.round(SH * 0.05); // vertical padding    (~54px on 1080p)

// Card dimensions — 9 visible at once; rest scroll into view
const CARD_GAP = 16;
const CARDS_PER_ROW = 9;
const CARD_W = Math.floor(
  (SW - PH * 2 - CARD_GAP * (CARDS_PER_ROW - 1)) / CARDS_PER_ROW
);
const CARD_H = Math.round(CARD_W * 0.9);

const CARDS = [
  { id: "vod",          label: "VoD",            icon: "videocam-outline" as const,       route: "/(tabs)/vod" },
  { id: "live-tv",      label: "Live TV",        icon: "tv-outline" as const,             route: "/(tabs)/live-tv" },
  { id: "radio",        label: "Radio",         icon: "radio-outline" as const,          route: "/(tabs)/radio" },
  { id: "hotel-info",   label: "Hotel Info",    icon: "business-outline" as const,       route: "/(tabs)/hotel-info" },
  { id: "promotions",   label: "Promotions",    icon: "pricetag-outline" as const,       route: "/(tabs)/promotions" },
  { id: "room-service", label: "Room Service",  icon: "bed-outline" as const,            route: "/(tabs)/room-service" },
  { id: "dining",       label: "Dining",        icon: "restaurant-outline" as const,     route: "/(tabs)/dining" },
  { id: "billing",      label: "Billing",       icon: "card-outline" as const,           route: "/(tabs)/billing" },
  { id: "flights",      label: "Flight Info",   icon: "airplane-outline" as const,       route: "/(tabs)/flights" },
  { id: "weather",      label: "Weather",       icon: "partly-sunny-outline" as const,   route: "/(tabs)/weather" },
  { id: "messages",     label: "Message",       icon: "mail-outline" as const,           route: "/(tabs)/messages" },
  { id: "tv-settings",  label: "Settings",      icon: "settings-outline" as const,       route: "/(tabs)/tv-settings" },
];

// ─── Rolling ticker ─────────────────────────────────────────────────────────────
function RollingTicker({ texts }: { texts: string[] }) {
  const fullText = texts.join("     •     ");
  const tx = useRef(new Animated.Value(SW)).current;
  const anim = useRef<Animated.CompositeAnimation | null>(null);

  const start = useCallback(
    (w: number) => {
      anim.current?.stop();
      tx.setValue(SW);
      anim.current = Animated.loop(
        Animated.timing(tx, {
          toValue: -w,
          duration: ((w + SW) / 100) * 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      anim.current.start();
    },
    [tx]
  );

  useEffect(() => {
    start(Math.max(fullText.length * 14, SW * 2));
    return () => anim.current?.stop();
  }, [fullText, start]);

  return (
    <View style={ticker.bar}>
      <Animated.View
        style={{ transform: [{ translateX: tx }], flexDirection: "row", alignItems: "center" }}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0) start(w);
        }}
      >
        <Text style={ticker.text} numberOfLines={1}>{fullText}</Text>
      </Animated.View>
    </View>
  );
}

const ticker = StyleSheet.create({
  bar: {
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.55)",
    height: 48,
    justifyContent: "center",
    borderRadius: 6,
  },
  text: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 20,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
});

// ─── Clock hook (12-hour format) ────────────────────────────────────────────────
function useClock() {
  const fmt = (d: Date) => {
    const h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    const time = `${h12}:${m} ${ampm}`;
    const day = d.toLocaleDateString("en-US", { weekday: "long" });
    const dateStr = d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    return { time, day, dateStr };
  };
  const [t, setT] = useState(() => fmt(new Date()));
  useEffect(() => {
    const id = setInterval(() => setT(fmt(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// ─── Single service card — transparent with Ionicon ─────────────────────────────
function Card({
  item,
  index,
  onPress,
  unreadCount,
}: {
  item: (typeof CARDS)[0];
  index: number;
  onPress: () => void;
  unreadCount?: number;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      focusable
      hasTVPreferredFocus={index === 0}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={onPress}
      accessible
      accessibilityLabel={item.label}
      style={[
        s.card,
        { marginLeft: index === 0 ? 0 : CARD_GAP },
        focused && s.cardFocused,
      ]}
    >
      <View style={{ position: "relative" }}>
        <Ionicons
          name={item.icon}
          size={focused ? 46 : 40}
          color="#fff"
          style={s.icon}
        />
        {/* Unread badge for messages */}
        {unreadCount != null && unreadCount > 0 && (
          <View style={s.unreadBadge}>
            <Text style={s.unreadBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>
      <Text style={[s.label, focused && s.labelFocused]} numberOfLines={1}>
        {item.label}
      </Text>
    </Pressable>
  );
}

// ─── Gear button ────────────────────────────────────────────────────────────────
function Gear() {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      focusable
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={() => router.push("/(tabs)/tv-settings" as never)}
      accessibilityLabel="Settings"
      style={[s.gear, focused && s.gearFocused]}
    >
      <Ionicons
        name="settings-outline"
        size={22}
        color={focused ? "#fff" : "rgba(255,255,255,0.75)"}
      />
    </Pressable>
  );
}

// ─── URL resolver ───────────────────────────────────────────────────────────────
function resolveUrl(url?: string, base?: string) {
  if (!url) return undefined;
  if (url.startsWith("http")) return url;
  const b = base?.replace(/\/$/, "") ?? "";
  return b ? `${b}${url}` : undefined;
}

// ─── Home screen ────────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { auth } = useAuth();
  const { data, refetch } = useContent();
  const { time, day, dateStr } = useClock();

  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        Alert.alert(
          "Exit App",
          "Are you sure you want to exit?",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Exit", style: "destructive", onPress: () => BackHandler.exitApp() },
          ],
        );
        return true;
      };
      const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
      return () => sub.remove();
    }, [])
  );

  const bgUrl    = resolveUrl(auth?.backgroundImageUrl ?? data?.backgroundImageUrl, auth?.serverUrl);
  const logoUrl  = resolveUrl(auth?.hotelLogoUrl ?? data?.hotelLogoUrl, auth?.serverUrl);
  const hotel    = (auth?.hotelName ?? data?.hotelName ?? "Hooray Hotel").toUpperCase();
  const room     = auth?.roomName ?? "";
  const guestName = data?.guestName ?? auth?.guestName ?? null;
  const welcome  = guestName
    ? `Welcome, ${guestName}`
    : (auth?.welcomeMessage ?? data?.welcomeMessage ?? "Welcome");
  const unread  = (data?.messages ?? []).filter((m) => !m.read).length;
  const tickers = data?.tickers ?? [];
  const enabledCards = data?.enabledCards;
  const visibleCards = Array.isArray(enabledCards)
    ? CARDS.filter(c => enabledCards.includes(c.id))
    : CARDS;

  const go = useCallback((cardId: string, route: string | null) => {
    if (cardId === "vod-external") {
      router.push("/(tabs)/vod");
      return;
    }
    if (route) router.push(route as never);
  }, []);

  // ── Render ──
  const overlay = (
    <View style={StyleSheet.absoluteFillObject}>

      {/* Subtle dark vignette — lighter than before to show background */}
      <View style={s.vignette} />

      {/* Strong gradient at the bottom for card readability */}
      <View style={s.bottomGradient} />

      {/* TOP BAR */}
      <View style={s.topBar}>
        {/* Left: clock + date + hotel name with logo */}
        <View>
          <Text style={s.clock}>{time}</Text>
          <Text style={s.dayText}>{day}</Text>
          <Text style={s.dateText}>{dateStr}</Text>
          <View style={s.hotelRow}>
            {logoUrl ? (
              <Image source={{ uri: logoUrl }} style={s.hotelLogo} resizeMode="contain" />
            ) : null}
            <Text style={s.hotelName}>{hotel}</Text>
          </View>
        </View>

        {/* Right: welcome + room + gear */}
        <View style={s.topRight}>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.welcome}>{welcome}</Text>
            {!!room && <Text style={s.room}>ROOM: {room}</Text>}
            {unread > 0 && (
              <View style={s.badge}>
                <Text style={s.badgeText}>{unread} new</Text>
              </View>
            )}
          </View>
          <Gear />
        </View>
      </View>

      {/* CARDS — transparent, single horizontal scrollable row at the bottom */}
      <View style={s.cardsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.row}
        >
          {visibleCards.map((card, i) => (
            <Card
              key={card.id}
              item={card}
              index={i}
              onPress={() => go(card.id, card.route)}
              unreadCount={card.id === "messages" ? unread : undefined}
            />
          ))}
        </ScrollView>

        {/* Ticker */}
        {tickers.length > 0 && (
          <View style={{ marginTop: 10 }}>
            <RollingTicker texts={tickers.map((t) => t.content)} />
          </View>
        )}
      </View>

      {/* Version label — helps confirm correct APK is installed */}
      <Text style={s.versionLabel}>v2.1</Text>
    </View>
  );

  if (bgUrl) {
    return (
      <ImageBackground source={{ uri: bgUrl }} style={s.fill} resizeMode="cover">
        {overlay}
      </ImageBackground>
    );
  }

  return <View style={[s.fill, s.darkBg]}>{overlay}</View>;
}

// ─── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  fill:   { flex: 1 },
  darkBg: { backgroundColor: "#07090F" },

  // Subtle top vignette only
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.18)",
  },

  // No bottom overlay — keep everything fully transparent
  bottomGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 0,
    backgroundColor: "transparent",
  },

  // Top bar
  topBar: {
    position: "absolute",
    top: PV,
    left: PH,
    right: PH,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  clock: {
    fontSize: 64,
    fontWeight: "200",
    color: "#fff",
    letterSpacing: -1,
    lineHeight: 68,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    fontFamily: Platform.OS === "android" ? "sans-serif-thin" : undefined,
  },
  dayText: {
    fontSize: 18,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "400",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    marginTop: 2,
  },
  dateText: {
    fontSize: 17,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "300",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    marginTop: 1,
  },
  hotelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 8,
  },
  hotelLogo: {
    width: 36,
    height: 36,
    borderRadius: 4,
  },
  hotelName: {
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    fontWeight: "700",
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  topRight: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  welcome: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  room: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 2,
    fontWeight: "500",
    marginTop: 3,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  badge: {
    backgroundColor: "#e74c3c",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 4,
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  gearFocused: {
    backgroundColor: "rgba(255,255,255,0.28)",
    borderColor: "#fff",
    transform: [{ scale: 1.1 }],
  },

  // Cards section — anchored near the very bottom edge
  cardsWrap: {
    position: "absolute",
    left: PH,
    right: PH,
    bottom: Math.round(SH * 0.02),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  // Card — fully transparent by default
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 14,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  cardFocused: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderColor: "rgba(255,255,255,0.85)",
    transform: [{ scale: 1.1 }],
  },

  icon: {
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },

  label: {
    fontSize: 11,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 4,
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  labelFocused: {
    color: "#fff",
    fontWeight: "700",
  },

  unreadBadge: {
    position: "absolute",
    top: -4,
    right: -8,
    backgroundColor: "#e74c3c",
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  unreadBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "800",
  },

  versionLabel: {
    position: "absolute",
    bottom: 8,
    right: 12,
    fontSize: 10,
    color: "rgba(255,255,255,0.25)",
    fontWeight: "400",
  },
});
