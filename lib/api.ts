import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuthData, SyncData } from "@/types";

const SERVER_URL_KEY = "hooray_tv_server_url";
const AUTH_KEY = "hooray_tv_auth";

export async function getServerUrl(): Promise<string> {
  const url = await AsyncStorage.getItem(SERVER_URL_KEY);
  return url ?? "";
}

export async function saveServerUrl(url: string): Promise<void> {
  await AsyncStorage.setItem(SERVER_URL_KEY, url.replace(/\/$/, ""));
}

export async function getStoredAuth(): Promise<AuthData | null> {
  const raw = await AsyncStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthData;
  } catch {
    return null;
  }
}

export async function saveAuth(auth: AuthData): Promise<void> {
  await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export async function clearAuth(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_KEY);
}

export async function apiLogin(
  serverUrl: string,
  username: string,
  password: string
): Promise<AuthData> {
  const base = serverUrl.replace(/\/$/, "");
  const res = await fetch(`${base}/api/tv/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error((data.error as string) ?? "Login failed");
  }
  return {
    token: data.token as string,
    userId: data.userId as number,
    username: data.username as string,
    roomName: data.roomName as string,
    hotelName: data.hotelName as string,
    welcomeMessage: data.welcomeMessage as string,
    backgroundImageUrl: (data.backgroundImageUrl as string) ?? undefined,
    hotelLogoUrl: (data.hotelLogoUrl as string) ?? undefined,
    hotelLocation: (data.hotelLocation as string) ?? undefined,
    guestName: (data.guestName as string) ?? undefined,
    serverUrl: base,
  };
}

export async function apiSync(auth: AuthData): Promise<SyncData> {
  const res = await fetch(
    `${auth.serverUrl}/api/tv/sync?token=${encodeURIComponent(auth.token)}`
  );
  const data = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error((data.error as string) ?? "Sync failed");
  }
  return data as unknown as SyncData;
}

export async function apiOrder(
  auth: AuthData,
  serviceId: number,
  quantity: number,
  notes?: string
): Promise<void> {
  const res = await fetch(`${auth.serverUrl}/api/tv/order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: auth.token, serviceId, quantity, notes }),
  });
  if (!res.ok) {
    const data = (await res.json()) as Record<string, unknown>;
    throw new Error((data.error as string) ?? "Order failed");
  }
}
