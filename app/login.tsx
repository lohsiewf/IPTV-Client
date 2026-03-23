import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { getServerUrl } from "@/lib/api";
import { useAuth } from "@/context/auth";
import Colors from "@/constants/colors";

function TVInput({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  rightElement,
}: {
  icon: string;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  rightElement?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, focused && styles.inputRowFocused]}>
        <Ionicons
          name={icon as any}
          size={18}
          color={focused ? Colors.ACCENT : Colors.TEXT_SECONDARY}
          style={styles.inputIcon}
        />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(v) => { onChangeText(v); }}
          placeholder={placeholder}
          placeholderTextColor={Colors.TEXT_SECONDARY}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize ?? "none"}
          autoCorrect={false}
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {rightElement}
      </View>
    </View>
  );
}

export default function LoginScreen() {
  const { login, auth } = useAuth();
  const DEFAULT_SERVER = "https://hooray-iptv-controller.replit.app";
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (auth) {
      router.replace("/(tabs)");
      return;
    }
    // Use previously saved URL if available, otherwise keep the default
    getServerUrl().then((url) => {
      if (url) setServerUrl(url);
    });
  }, [auth]);

  const handleLogin = async () => {
    if (!serverUrl.trim() || !username.trim() || !password.trim()) {
      setError("All fields are required");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      await login(serverUrl.trim(), username.trim(), password.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Login failed";
      setError(msg);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Ionicons name="tv" size={36} color={Colors.ACCENT} />
            </View>
            <Text style={styles.brand}>Hooray IPTV</Text>
            <Text style={styles.subtitle}>Sign in to your TV account</Text>
          </View>

          <View style={styles.fields}>
            <TVInput
              icon="globe-outline"
              label="Server URL"
              value={serverUrl}
              onChangeText={(v) => { setServerUrl(v); setError(""); }}
              placeholder="https://yourhotel.replit.app"
              keyboardType="url"
            />
            <TVInput
              icon="person-outline"
              label="Username"
              value={username}
              onChangeText={(v) => { setUsername(v); setError(""); }}
              placeholder="room101"
            />
            <TVInput
              icon="lock-closed-outline"
              label="Password"
              value={password}
              onChangeText={(v) => { setPassword(v); setError(""); }}
              placeholder="••••••"
              secureTextEntry={!showPassword}
              rightElement={
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  focusable
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={18}
                    color={Colors.TEXT_SECONDARY}
                  />
                </Pressable>
              }
            />
          </View>

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={Colors.ERROR} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            style={({ focused, pressed }) => [
              styles.btn,
              (isLoading) && styles.btnDisabled,
              focused && styles.btnFocused,
            ]}
            onPress={handleLogin}
            disabled={isLoading}
            focusable
            hasTVPreferredFocus={!serverUrl}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="log-in-outline" size={20} color="#fff" />
                <Text style={styles.btnText}>Sign In</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: Colors.BG },
  scroll: {
    flexGrow: 1, justifyContent: "center", alignItems: "center",
    padding: 24, minHeight: "100%",
  },
  card: {
    width: "100%", maxWidth: 440,
    backgroundColor: Colors.SURFACE, borderRadius: 24, padding: 32,
    borderWidth: 1, borderColor: Colors.BORDER,
  },
  logoWrap: { alignItems: "center", marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: Colors.SURFACE2, alignItems: "center", justifyContent: "center",
    marginBottom: 16, borderWidth: 1, borderColor: Colors.BORDER,
  },
  brand: { fontSize: 28, fontFamily: "Inter_700Bold", color: Colors.TEXT, marginBottom: 6 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY },
  fields: { gap: 16, marginBottom: 20 },
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.TEXT_SECONDARY, marginLeft: 2 },
  inputRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.SURFACE2, borderRadius: 12,
    borderWidth: 2, borderColor: Colors.BORDER,
    paddingHorizontal: 14, height: 50,
  },
  inputRowFocused: { borderColor: Colors.ACCENT },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: Colors.TEXT, fontSize: 15, fontFamily: "Inter_400Regular" },
  eyeBtn: { padding: 4 },
  errorBox: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: `${Colors.ERROR}15`, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: `${Colors.ERROR}30`, marginBottom: 16,
  },
  errorText: { color: Colors.ERROR, fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  btn: {
    backgroundColor: Colors.ACCENT, borderRadius: 14, height: 52,
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, marginTop: 4, borderWidth: 2, borderColor: "transparent",
  },
  btnFocused: { borderColor: "#fff", transform: [{ scale: 1.03 }] },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
