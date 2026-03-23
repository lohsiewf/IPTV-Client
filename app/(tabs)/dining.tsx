import React, { useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator, Image, Alert, Modal, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import { useAuth } from "@/context/auth";
import { apiOrder } from "@/lib/api";
import Colors from "@/constants/colors";
import { TVButton } from "@/components/TVButton";
import type { HotelService } from "@/types";

function DiningCard({ service, index, onOrder }: { service: HotelService; index: number; onOrder: (s: HotelService) => void }) {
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
      <View style={styles.imgWrap}>
        {service.imageUrl ? (
          <Image source={{ uri: service.imageUrl }} style={styles.img} resizeMode="cover" />
        ) : (
          <View style={styles.imgPlaceholder}>
            <Ionicons name="restaurant-outline" size={28} color="rgba(255,255,255,0.25)" />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={[styles.name, focused && styles.nameFocused]} numberOfLines={2}>{service.name}</Text>
        {service.description && <Text style={[styles.desc, focused && styles.descFocused]} numberOfLines={2}>{service.description}</Text>}
        <View style={styles.footer}>
          {service.price != null && <Text style={styles.price}>${Number(service.price).toFixed(2)}</Text>}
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
  const doOrder = async () => { setLoading(true); try { await onConfirm(qty, notes); } finally { setLoading(false); } };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <Text style={modal.title}>{service.name}</Text>
          {service.price != null && <Text style={modal.price}>${Number(service.price).toFixed(2)} each</Text>}
          <View style={modal.qtyRow}>
            <TVButton style={modal.btn} focusedStyle={modal.btnFocused} onPress={() => setQty(Math.max(1, qty - 1))}><Text style={modal.btnTxt}>−</Text></TVButton>
            <Text style={modal.qty}>{qty}</Text>
            <TVButton style={modal.btn} focusedStyle={modal.btnFocused} onPress={() => setQty(qty + 1)}><Text style={modal.btnTxt}>+</Text></TVButton>
          </View>
          <TextInput style={modal.notes} value={notes} onChangeText={setNotes} placeholder="Special requests..." placeholderTextColor="rgba(255,255,255,0.3)" multiline />
          <View style={modal.btns}>
            <TVButton style={modal.cancel} focusedStyle={modal.cancelFoc} onPress={onClose}><Text style={modal.cancelTxt}>Cancel</Text></TVButton>
            <TVButton style={modal.confirm} focusedStyle={modal.confirmFoc} onPress={doOrder} hasTVPreferredFocus>
              {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={modal.confirmTxt}>Order</Text>}
            </TVButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function DiningScreen() {
  const { auth } = useAuth();
  const { data, isLoading } = useContent();
  const [selected, setSelected] = useState<HotelService | null>(null);
  const all = data?.hotelServices ?? [];
  const services = all.filter(s => s.category?.toLowerCase().includes("dining") || s.category?.toLowerCase().includes("food") || s.category?.toLowerCase().includes("restaurant") || s.category?.toLowerCase().includes("menu")) || all;

  const handleConfirm = async (qty: number, notes: string) => {
    if (!selected || !auth) return;
    try {
      await apiOrder(auth, selected.id, qty, notes || undefined);
      setSelected(null);
      Alert.alert("Order Placed!", `Your order for ${selected.name} will be delivered to your room.`);
    } catch (e: unknown) { Alert.alert("Error", e instanceof Error ? e.message : "Order failed"); }
  };

  return (
    <TVScreen title="Dining" subtitle={`${services.length} item${services.length !== 1 ? "s" : ""} available`}>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.ACCENT} /></View>
      ) : services.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="restaurant-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Dining Options</Text>
          <Text style={styles.emptyText}>In-room dining will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(s) => String(s.id)}
          renderItem={({ item, index }) => <DiningCard service={item} index={index} onOrder={setSelected} />}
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
  imgWrap: { width: 130, backgroundColor: "rgba(255,255,255,0.02)" },
  img: { width: "100%", height: "100%", minHeight: 110 },
  imgPlaceholder: { width: "100%", minHeight: 110, alignItems: "center", justifyContent: "center" },
  body: { flex: 1, padding: 16, gap: 5 },
  name: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  nameFocused: { color: Colors.ACCENT },
  desc: { fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 18 },
  descFocused: { color: "rgba(255,255,255,0.65)" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  price: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.ACCENT },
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
    width: "65%",
    maxWidth: 460,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    gap: 14,
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  price: { fontSize: 16, color: Colors.ACCENT, fontFamily: "Inter_600SemiBold" },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 20, justifyContent: "center" },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
  },
  btnFocused: { borderColor: Colors.ACCENT, backgroundColor: "rgba(245,166,35,0.15)", transform: [{ scale: 1.1 }] },
  btnTxt: { fontSize: 20, color: "#fff" },
  qty: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", minWidth: 36, textAlign: "center" },
  notes: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 12,
    color: "#fff",
    fontSize: 14,
    minHeight: 55,
    textAlignVertical: "top",
  },
  btns: { flexDirection: "row", gap: 10 },
  cancel: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelFoc: { borderColor: "rgba(255,255,255,0.4)" },
  cancelTxt: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
  confirm: {
    flex: 2,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmFoc: { borderWidth: 2, borderColor: "#fff" },
  confirmTxt: { color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
