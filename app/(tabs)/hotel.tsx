import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useContent } from "@/context/content";
import { useAuth } from "@/context/auth";
import { apiOrder } from "@/lib/api";
import Colors from "@/constants/colors";
import type { HotelService } from "@/types";

function TVButton({
  onPress,
  style,
  focusedStyle,
  children,
  hasTVPreferredFocus,
}: {
  onPress: () => void;
  style: object | object[];
  focusedStyle?: object;
  children: React.ReactNode;
  hasTVPreferredFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[style, focused && focusedStyle]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={hasTVPreferredFocus}
    >
      {children}
    </Pressable>
  );
}

interface OrderModalProps {
  service: HotelService | null;
  onClose: () => void;
  onConfirm: (quantity: number, notes: string) => Promise<void>;
}

function OrderModal({ service, onClose, onConfirm }: OrderModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  if (!service) return null;

  const handleOrder = async () => {
    setLoading(true);
    try {
      await onConfirm(quantity, notes);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <View style={modal.header}>
            <Text style={modal.title}>Order Service</Text>
            <TVButton onPress={onClose} style={modal.closeBtn} focusedStyle={modal.closeBtnFocused}>
              <Ionicons name="close" size={22} color={Colors.TEXT_SECONDARY} />
            </TVButton>
          </View>

          <View style={modal.serviceRow}>
            {service.imageUrl ? (
              <Image source={{ uri: service.imageUrl }} style={modal.serviceImg} resizeMode="cover" />
            ) : (
              <View style={modal.servicePlaceholder}>
                <Ionicons name="cube-outline" size={24} color={Colors.ACCENT} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={modal.serviceName}>{service.name}</Text>
              {service.price != null && (
                <Text style={modal.servicePrice}>${Number(service.price).toFixed(2)}</Text>
              )}
            </View>
          </View>

          <Text style={modal.fieldLabel}>Quantity</Text>
          <View style={modal.qtyRow}>
            <TVButton
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
              style={modal.qtyBtn}
              focusedStyle={modal.qtyBtnFocused}
            >
              <Ionicons name="remove" size={20} color={Colors.TEXT} />
            </TVButton>
            <Text style={modal.qtyValue}>{quantity}</Text>
            <TVButton
              onPress={() => setQuantity(quantity + 1)}
              style={modal.qtyBtn}
              focusedStyle={modal.qtyBtnFocused}
            >
              <Ionicons name="add" size={20} color={Colors.TEXT} />
            </TVButton>
          </View>

          <Text style={modal.fieldLabel}>Special requests (optional)</Text>
          <TextInput
            style={modal.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any special instructions..."
            placeholderTextColor={Colors.TEXT_SECONDARY}
            multiline
            numberOfLines={3}
          />

          {service.price != null && (
            <View style={modal.totalRow}>
              <Text style={modal.totalLabel}>Total</Text>
              <Text style={modal.totalValue}>
                ${(Number(service.price) * quantity).toFixed(2)}
              </Text>
            </View>
          )}

          <TVButton
            onPress={handleOrder}
            style={[modal.orderBtn, loading && { opacity: 0.6 }]}
            focusedStyle={modal.orderBtnFocused}
            hasTVPreferredFocus
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={18} color="#fff" />
                <Text style={modal.orderBtnText}>Place Order</Text>
              </>
            )}
          </TVButton>
        </View>
      </View>
    </Modal>
  );
}

function ServiceCard({
  service,
  onOrder,
  hasTVPreferredFocus,
}: {
  service: HotelService;
  onOrder: (s: HotelService) => void;
  hasTVPreferredFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onPress={() => onOrder(service)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={hasTVPreferredFocus}
    >
      <View style={styles.cardImgWrap}>
        {service.imageUrl ? (
          <Image source={{ uri: service.imageUrl }} style={styles.cardImg} resizeMode="cover" />
        ) : (
          <View style={styles.cardImgPlaceholder}>
            <Ionicons name="cube-outline" size={32} color={focused ? "#fff" : Colors.ACCENT} />
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          {service.category && (
            <View style={[styles.catTag, focused && styles.catTagFocused]}>
              <Text style={[styles.catText, focused && styles.catTextFocused]}>{service.category}</Text>
            </View>
          )}
        </View>
        <Text style={[styles.cardName, focused && styles.focusedText]} numberOfLines={2}>
          {service.name}
        </Text>
        {service.description && (
          <Text style={[styles.cardDesc, focused && styles.focusedSubText]} numberOfLines={2}>
            {service.description}
          </Text>
        )}
        <View style={styles.cardFooter}>
          {service.price != null && (
            <Text style={[styles.price, focused && styles.priceFocused]}>
              ${Number(service.price).toFixed(2)}
            </Text>
          )}
          <View style={[styles.orderBtn, focused && styles.orderBtnFocused]}>
            <Ionicons name="add" size={16} color={focused ? Colors.ACCENT : "#fff"} />
            <Text style={[styles.orderBtnText, focused && styles.orderBtnTextFocused]}>Order</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function HotelScreen() {
  const insets = useSafeAreaInsets();
  const { auth } = useAuth();
  const { data, isLoading, isError, refetch } = useContent();
  const [selected, setSelected] = useState<HotelService | null>(null);

  const services = data?.hotelServices ?? [];

  const handleConfirm = async (quantity: number, notes: string) => {
    if (!selected || !auth) return;
    try {
      await apiOrder(auth, selected.id, quantity, notes || undefined);
      setSelected(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Order Placed!",
        `Your order for ${selected.name} has been placed. Our staff will attend to you shortly.`,
        [{ text: "OK" }]
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Order failed";
      Alert.alert("Error", msg);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.screenTitle}>Hotel Services</Text>
          <Text style={styles.screenSub}>Order to your room</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.ACCENT} />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={52} color={Colors.TEXT_SECONDARY} />
          <Text style={styles.emptyTitle}>Connection Error</Text>
          <TVButton
            onPress={() => refetch()}
            style={styles.retryBtn}
            focusedStyle={styles.retryBtnFocused}
            hasTVPreferredFocus
          >
            <Text style={styles.retryText}>Retry</Text>
          </TVButton>
        </View>
      ) : services.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="restaurant-outline" size={52} color={Colors.TEXT_SECONDARY} />
          <Text style={styles.emptyTitle}>No Services Available</Text>
          <Text style={styles.emptyText}>Hotel services will appear here once configured.</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item, index }) => (
            <ServiceCard
              service={item}
              onOrder={setSelected}
              hasTVPreferredFocus={index === 0}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <OrderModal
        service={selected}
        onClose={() => setSelected(null)}
        onConfirm={handleConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.BG },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: Colors.BORDER,
  },
  screenTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.TEXT },
  screenSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY, marginTop: 2 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold", color: Colors.TEXT, marginTop: 8 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY, textAlign: "center" },
  retryBtn: { backgroundColor: Colors.ACCENT, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10, marginTop: 8 },
  retryBtnFocused: { borderWidth: 2, borderColor: "#fff", transform: [{ scale: 1.05 }] },
  retryText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
  list: { padding: 20, gap: 14 },
  card: {
    backgroundColor: Colors.SURFACE, borderRadius: 16,
    borderWidth: 2, borderColor: Colors.BORDER,
    flexDirection: "row", overflow: "hidden",
  },
  cardFocused: {
    borderColor: Colors.ACCENT,
    backgroundColor: Colors.SURFACE2,
    transform: [{ scale: 1.01 }],
  },
  cardImgWrap: { width: 110, backgroundColor: Colors.SURFACE2 },
  cardImg: { width: "100%", height: "100%" },
  cardImgPlaceholder: { width: "100%", height: "100%", minHeight: 120, alignItems: "center", justifyContent: "center" },
  cardBody: { flex: 1, padding: 14, gap: 6 },
  cardTop: { flexDirection: "row", alignItems: "center" },
  catTag: { backgroundColor: Colors.SURFACE2, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: Colors.BORDER },
  catTagFocused: { backgroundColor: Colors.ACCENT, borderColor: Colors.ACCENT },
  catText: { fontSize: 10, fontFamily: "Inter_500Medium", color: Colors.TEXT_SECONDARY },
  catTextFocused: { color: "#fff" },
  cardName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.TEXT },
  cardDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.TEXT_SECONDARY, lineHeight: 18 },
  focusedText: { color: Colors.ACCENT },
  focusedSubText: { color: Colors.TEXT },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  price: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.ACCENT },
  priceFocused: { color: Colors.ACCENT },
  orderBtn: {
    backgroundColor: Colors.ACCENT, flexDirection: "row", alignItems: "center",
    gap: 4, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10,
  },
  orderBtnFocused: { backgroundColor: "#fff", borderWidth: 2, borderColor: Colors.ACCENT },
  orderBtnText: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 13 },
  orderBtnTextFocused: { color: Colors.ACCENT },
});

const modal = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center", alignItems: "center", padding: 24,
  },
  sheet: {
    backgroundColor: Colors.SURFACE, borderRadius: 20, padding: 24,
    width: "100%", maxWidth: 480, borderWidth: 1, borderColor: Colors.BORDER,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", color: Colors.TEXT },
  closeBtn: { padding: 8, borderRadius: 8 },
  closeBtnFocused: { backgroundColor: Colors.SURFACE2, borderWidth: 2, borderColor: Colors.ACCENT },
  serviceRow: {
    flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 20,
    backgroundColor: Colors.SURFACE2, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.BORDER,
  },
  serviceImg: { width: 56, height: 56, borderRadius: 10 },
  servicePlaceholder: { width: 56, height: 56, borderRadius: 10, backgroundColor: Colors.BG, alignItems: "center", justifyContent: "center" },
  serviceName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: Colors.TEXT },
  servicePrice: { fontSize: 14, fontFamily: "Inter_700Bold", color: Colors.ACCENT, marginTop: 4 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.TEXT_SECONDARY, marginBottom: 8 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 20 },
  qtyBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.SURFACE2,
    alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: Colors.BORDER,
  },
  qtyBtnFocused: { borderColor: Colors.ACCENT, backgroundColor: Colors.BG, transform: [{ scale: 1.1 }] },
  qtyValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: Colors.TEXT, minWidth: 40, textAlign: "center" },
  notesInput: {
    backgroundColor: Colors.SURFACE2, borderRadius: 12, borderWidth: 1, borderColor: Colors.BORDER,
    padding: 12, color: Colors.TEXT, fontFamily: "Inter_400Regular", fontSize: 14,
    marginBottom: 20, minHeight: 80, textAlignVertical: "top",
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  totalLabel: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.TEXT_SECONDARY },
  totalValue: { fontSize: 20, fontFamily: "Inter_700Bold", color: Colors.ACCENT },
  orderBtn: {
    backgroundColor: Colors.ACCENT, borderRadius: 14, height: 50,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
  },
  orderBtnFocused: { backgroundColor: "#fff", borderWidth: 2, borderColor: Colors.ACCENT },
  orderBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
