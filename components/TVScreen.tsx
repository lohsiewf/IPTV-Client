import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";

interface TVScreenProps {
  title: string;
  emoji?: string;
  subtitle?: string;
  children: React.ReactNode;
  scrollable?: boolean;
  backgroundImageUrl?: string;
  rightHeader?: React.ReactNode;
}

export function TVScreen({ title, emoji, subtitle, children, scrollable = false, backgroundImageUrl, rightHeader }: TVScreenProps) {
  const [backFocused, setBackFocused] = useState(false);

  const header = (
    <View style={styles.header}>
      <View style={styles.headerInner}>
        <Pressable
          focusable
          onFocus={() => setBackFocused(true)}
          onBlur={() => setBackFocused(false)}
          onPress={() => router.back()}
          style={[styles.backBtn, backFocused && styles.backBtnFocused]}
          accessible
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={20} color={backFocused ? "#fff" : "rgba(255,255,255,0.7)"} />
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {rightHeader ?? null}
      </View>
    </View>
  );

  const body = scrollable ? (
    <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {header}
      {children}
    </ScrollView>
  ) : (
    <View style={styles.flex}>
      {header}
      {children}
    </View>
  );

  if (backgroundImageUrl) {
    return (
      <ImageBackground source={{ uri: backgroundImageUrl }} style={styles.fill} resizeMode="cover">
        <View style={[StyleSheet.absoluteFillObject, styles.bgOverlay]} pointerEvents="none" />
        {body}
      </ImageBackground>
    );
  }

  return (
    <View style={[styles.fill, styles.solidBg]}>
      <LinearGradient
        colors={["rgba(15,18,32,0.98)", "rgba(7,9,15,0.95)"]}
        style={StyleSheet.absoluteFillObject}
      />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  solidBg: { backgroundColor: Colors.BG },
  flex: { flex: 1 },
  bgOverlay: { backgroundColor: "rgba(0,0,0,0.55)" },
  scrollContent: { paddingBottom: 40 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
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
  backBtnFocused: {
    backgroundColor: Colors.ACCENT,
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.08 }],
  },
  titleWrap: { flex: 1 },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.5)",
    marginTop: 2,
  },
});
