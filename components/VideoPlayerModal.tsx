import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  BackHandler,
  Platform,
  StatusBar,
} from "react-native";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

const { width: W, height: H } = Dimensions.get("window");
const HIDE_CONTROLS_AFTER = 4000;

interface Props {
  visible: boolean;
  title: string;
  uri: string;
  onClose: () => void;
}

export function VideoPlayerModal({ visible, title, uri, onClose }: Props) {
  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPlaying = status?.isLoaded ? status.isPlaying : false;
  const isLoading = !status?.isLoaded;
  // Only show spinner on initial load — not during normal live-stream buffering
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);

  const scheduleHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), HIDE_CONTROLS_AFTER);
  }, []);

  const bringUpControls = useCallback(() => {
    setShowControls(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (visible) {
      setShowControls(true);
      setHasStartedPlaying(false);
      setStatus(null);
      scheduleHide();
    }
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [visible, uri, scheduleHide]);

  // Hardware back button closes the player
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const togglePlay = useCallback(async () => {
    bringUpControls();
    if (!videoRef.current) return;
    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  }, [isPlaying, bringUpControls]);

  const handleStatusUpdate = useCallback((s: AVPlaybackStatus) => {
    setStatus(s);
    if (s.isLoaded && s.isPlaying) setHasStartedPlaying(true);
  }, []);

  const durationMs = status?.isLoaded ? (status.durationMillis ?? 0) : 0;
  const positionMs = status?.isLoaded ? (status.positionMillis ?? 0) : 0;
  const progress = durationMs > 0 ? positionMs / durationMs : 0;

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m % 60)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
  };

  const seek = useCallback(async (direction: "back" | "forward") => {
    bringUpControls();
    if (!videoRef.current || !status?.isLoaded) return;
    const delta = direction === "forward" ? 10000 : -10000;
    const pos = Math.max(0, Math.min((status.positionMillis ?? 0) + delta, durationMs));
    await videoRef.current.setPositionAsync(pos);
  }, [status, durationMs, bringUpControls]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      hardwareAccelerated
    >
      <StatusBar hidden />
      <View style={styles.container}>
        <Video
          ref={videoRef}
          source={{ uri }}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay
          onPlaybackStatusUpdate={handleStatusUpdate}
          useNativeControls={false}
        />

        {/* Tap to show/hide controls */}
        <Pressable style={StyleSheet.absoluteFill} onPress={bringUpControls} />

        {/* Show spinner only on initial load before first frame plays */}
        {(isLoading || !hasStartedPlaying) && (
          <View style={styles.spinner}>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        )}

        {/* Controls overlay */}
        {showControls && (
          <View style={styles.controls}>
            {/* Top bar */}
            <View style={styles.topBar}>
              <Pressable
                style={({ focused }) => [styles.closeBtn, focused && styles.btnFocused]}
                onPress={onClose}
                focusable
              >
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
            </View>

            {/* Centre play controls */}
            <View style={styles.centreRow}>
              <Pressable
                style={({ focused }) => [styles.ctrlBtn, focused && styles.btnFocused]}
                onPress={() => seek("back")}
                focusable
              >
                <Ionicons name="play-back" size={28} color="#fff" />
                <Text style={styles.ctrlLabel}>-10s</Text>
              </Pressable>

              <Pressable
                style={({ focused }) => [styles.ctrlBtnBig, focused && styles.btnFocusedBig]}
                onPress={togglePlay}
                focusable
                hasTVPreferredFocus
              >
                <Ionicons name={isPlaying ? "pause" : "play"} size={40} color="#fff" />
              </Pressable>

              <Pressable
                style={({ focused }) => [styles.ctrlBtn, focused && styles.btnFocused]}
                onPress={() => seek("forward")}
                focusable
              >
                <Ionicons name="play-forward" size={28} color="#fff" />
                <Text style={styles.ctrlLabel}>+10s</Text>
              </Pressable>
            </View>

            {/* Progress bar (only for VOD, not live) */}
            {durationMs > 0 && (
              <View style={styles.progressRow}>
                <Text style={styles.timeText}>{formatTime(positionMs)}</Text>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
                </View>
                <Text style={styles.timeText}>{formatTime(durationMs)}</Text>
              </View>
            )}

            {/* Live indicator for streams without duration */}
            {durationMs === 0 && status?.isLoaded && (
              <View style={styles.liveRow}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", width: W, height: H },
  video: { ...StyleSheet.absoluteFillObject },
  spinner: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  controls: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 40,
    paddingVertical: 28,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  title: {
    flex: 1,
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  centreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 40,
  },
  ctrlBtn: {
    alignItems: "center",
    justifyContent: "center",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 2,
    borderColor: "transparent",
    gap: 2,
  },
  ctrlBtnBig: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  btnFocused: {
    borderColor: "#fff",
    backgroundColor: "rgba(255,255,255,0.3)",
    transform: [{ scale: 1.1 }],
  },
  btnFocusedBig: {
    borderColor: "#fff",
    backgroundColor: "rgba(255,255,255,0.35)",
    transform: [{ scale: 1.08 }],
  },
  ctrlLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 10,
    fontWeight: "600",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  timeText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "600",
    minWidth: 52,
    textAlign: "center",
  },
  progressBg: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#e50914",
    borderRadius: 3,
  },
  liveRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#e50914",
  },
  liveText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 2,
  },
});
