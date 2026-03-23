import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, Image, Alert, Modal, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import { useAuth } from "@/context/auth";
import { apiOrder } from "@/lib/api";
import Colors from "@/constants/colors";
import { TVButton } from "@/components/TVButton";
import type { HotelService } from "@/types";

function ServiceCard({ service, index, onOrder }: { service: HotelService; index: number; onOrder: (s: HotelService) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      style={[styles.card, focused && styles.cardFocused]}
      onPress={() => onOrder(service)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={styles.cardImgWrap}>
        {service.imageUrl ? (
          <Image source={{ uri: service.imageUrl }} style={styles.cardImg} resizeMode="cover" />
        ) : (
          <View style={styles.cardImgPlaceholder}>
            <Ionicons name="cube-outline" size={28} color="rgba(255,255,255,0.25)" />
          </View>
        )}
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.cardName, focused && styles.cardNameFocused]} numberOfLines={2}>{service.name}</Text>
        {service.description && <Text style={[styles.cardDesc, focused && styles.cardDescFocused]} numberOfLines={2}>{service.description}</Text>}
        <View style={styles.cardFooter}>
          {service.price != null && (
            <Text style={[styles.price, focused && styles.priceFocused]}>${Number(service.price).toFixed(2)}</Text>
          )}
          <View style={[styles.orderBtn, focused && styles.orderBtnFocused]}>
            <Ionicons name="add-circle-outline" size={14} color={focused ? Colors.BG : "rgba(255,255,255,0.8)"} />
            <Text style={[styles.orderBtnText, focused && styles.orderBtnTextFocused]}>Order</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function OrderModal({ service, onClose, onConfirm }: { service: HotelService | null; onClose: () => void; onConfirm: (qty: number, notes: string) => Promise<void> }) {
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  if (!service) return null;
  const handleOrder = async () => { setLoading(true); try { await onConfirm(qty, notes); } finally { setLoading(false); } };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <Text style={modal.title}>Order: {service.name}</Text>
          {service.price != null && <Text style={modal.price}>${Number(service.price).toFixed(2)} each</Text>}
          <View style={modal.qtyRow}>
            <TVButton style={modal.qtyBtn} focusedStyle={modal.qtyBtnFocused} onPress={() => setQty(Math.max(1, qty - 1))}><Text style={modal.qtyBtnTxt}>−</Text></TVButton>
            <Text style={modal.qtyVal}>{qty}</Text>
            <TVButton style={modal.qtyBtn} focusedStyle={modal.qtyBtnFocused} onPress={() => setQty(qty + 1)}><Text style={modal.qtyBtnTxt}>+</Text></TVButton>
          </View>
          <TextInput style={modal.notes} value={notes} onChangeText={setNotes} placeholder="Special requests..." placeholderTextColor="rgba(255,255,255,0.3)" multiline />
          {service.price != null && <Text style={modal.total}>Total: ${(Number(service.price) * qty).toFixed(2)}</Text>}
          <View style={modal.btns}>
            <TVButton style={modal.cancelBtn} focusedStyle={modal.cancelBtnFocused} onPress={onClose}><Text style={modal.cancelTxt}>Cancel</Text></TVButton>
            <TVButton style={modal.confirmBtn} focusedStyle={modal.confirmBtnFocused} onPress={handleOrder} hasTVPreferredFocus>
              {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={modal.confirmTxt}>Place Order</Text>}
            </TVButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function RoomServiceScreen() {
  const { auth } = useAuth();
  const { data, isLoading } = useContent();
  const [selected, setSelected] = useState<HotelService | null>(null);
  const services = (data?.hotelServices ?? []).filter(s => !s.category || s.category.toLowerCase().includes("room") || s.category.toLowerCase().includes("service") || !(s.category?.toLowerCase().includes("dining") || s.category?.toLowerCase().includes("food") || s.category?.toLowerCase().includes("restaurant")));

  const handleConfirm = async (qty: number, notes: string) => {
    if (!selected || !auth) return;
    try {
      await apiOrder(auth, selected.id, qty, notes || undefined);
      setSelected(null);
      Alert.alert("Order Placed!", `Your order for ${selected.name} has been placed. Our staff will attend to you shortly.`);
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Order failed");
    }
  };

  return (
    <TVScreen title="Room Service" subtitle={`${services.length} service${services.length !== 1 ? "s" : ""} available`}>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.ACCENT} /></View>
      ) : services.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bed-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Room Services</Text>
          <Text style={styles.emptyText}>Room services will appear here once configured.</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item, index }) => <ServiceCard service={item} index={index} onOrder={setSelected} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
      <OrderModal service={selected} onClose={() => setSelected(null)} onConfirm={handleConfirm} />
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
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
  cardImgWrap: { width: 120, backgroundColor: "rgba(255,255,255,0.02)" },
  cardImg: { width: "100%", height: "100%", minHeight: 100 },
  cardImgPlaceholder: { width: "100%", minHeight: 100, alignItems: "center", justifyContent: "center" },
  cardBody: { flex: 1, padding: 16, gap: 6 },
  cardName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  cardNameFocused: { color: Colors.ACCENT },
  cardDesc: { fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 18 },
  cardDescFocused: { color: "rgba(255,255,255,0.65)" },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  price: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.ACCENT },
  priceFocused: { color: Colors.ACCENT },
  orderBtn: {
    backgroundColor: "rgba(245,166,35,0.2)",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(245,166,35,0.3)",
  },
  orderBtnFocused: {
    backgroundColor: Colors.ACCENT,
    borderColor: Colors.ACCENT,
  },
  orderBtnText: { color: "rgba(255,255,255,0.8)", fontFamily: "Inter_600SemiBold", fontSize: 12 },
  orderBtnTextFocused: { color: Colors.BG },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "center", alignItems: "center", padding: 24 },
  sheet: {
    backgroundColor: "rgba(22,26,46,0.98)",
    borderRadius: 20,
    padding: 28,
    width: "70%",
    maxWidth: 480,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    gap: 16,
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  price: { fontSize: 16, color: Colors.ACCENT, fontFamily: "Inter_600SemiBold" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 24, justifyContent: "center" },
  qtyBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  qtyBtnFocused: { borderColor: Colors.ACCENT, backgroundColor: "rgba(245,166,35,0.15)", transform: [{ scale: 1.1 }] },
  qtyBtnTxt: { fontSize: 20, color: "#fff" },
  qtyVal: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", minWidth: 40, textAlign: "center" },
  notes: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 12,
    color: "#fff",
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: "top",
  },
  total: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  btns: { flexDirection: "row", gap: 12 },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnFocused: { borderColor: "rgba(255,255,255,0.4)" },
  cancelTxt: { color: "rgba(255,255,255,0.5)", fontSize: 15 },
  confirmBtn: {
    flex: 2,
    height: 46,
    borderRadius: 12,
    backgroundColor: Colors.ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmBtnFocused: { borderWidth: 2, borderColor: "#fff" },
  confirmTxt: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 15 },
});
