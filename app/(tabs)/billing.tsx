import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { TVScreen } from "@/components/TVScreen";
import { useContent } from "@/context/content";
import Colors from "@/constants/colors";
import type { BillingCharge } from "@/types";

function ChargeRow({ charge, index }: { charge: BillingCharge; index: number }) {
  const [focused, setFocused] = useState(false);
  const isPaid = charge.status === "paid";
  return (
    <Pressable
      style={[styles.row, focused && styles.rowFocused]}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      focusable
      hasTVPreferredFocus={index === 0}
    >
      <View style={[styles.statusDot, isPaid ? styles.dotPaid : styles.dotUnpaid]} />
      <View style={styles.rowLeft}>
        <Text style={[styles.rowDesc, focused && styles.rowDescFocused]} numberOfLines={1}>{charge.description}</Text>
        {charge.chargedAt && (
          <Text style={[styles.rowDate, focused && styles.rowDateFocused]}>
            {new Date(charge.chargedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </Text>
        )}
      </View>
      <Text style={[styles.amount, focused && styles.amountFocused]}>${charge.amount.toFixed(2)}</Text>
      <View style={[styles.badge, isPaid ? styles.badgePaid : styles.badgeUnpaid]}>
        <Text style={[styles.badgeText, isPaid ? styles.badgeTextPaid : styles.badgeTextUnpaid]}>
          {isPaid ? "Paid" : "Unpaid"}
        </Text>
      </View>
    </Pressable>
  );
}

export default function BillingScreen() {
  const { data, isLoading } = useContent();
  const charges = data?.billing ?? [];
  const total = charges.reduce((sum, c) => sum + c.amount, 0);
  const unpaid = charges.filter((c) => c.status === "unpaid").reduce((sum, c) => sum + c.amount, 0);

  const renderItem = useCallback(({ item, index }: { item: BillingCharge; index: number }) => (
    <ChargeRow charge={item} index={index} />
  ), []);

  return (
    <TVScreen title="Billing" subtitle="Your room charges">
      {charges.length > 0 && (
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Ionicons name="receipt-outline" size={18} color="rgba(255,255,255,0.4)" />
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="alert-circle-outline" size={18} color="#ef4444" />
            <Text style={styles.summaryLabel}>Outstanding</Text>
            <Text style={[styles.summaryValue, { color: "#ef4444" }]}>${unpaid.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Ionicons name="checkmark-circle-outline" size={18} color="#22c55e" />
            <Text style={styles.summaryLabel}>Paid</Text>
            <Text style={[styles.summaryValue, { color: "#22c55e" }]}>${(total - unpaid).toFixed(2)}</Text>
          </View>
        </View>
      )}
      {isLoading ? (
        <View style={styles.center}><Text style={styles.loading}>Loading...</Text></View>
      ) : charges.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="card-outline" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTitle}>No Charges</Text>
          <Text style={styles.emptyText}>Your billing summary will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={charges}
          keyExtractor={(c) => String(c.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </TVScreen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  loading: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.7)", marginTop: 8 },
  emptyText: { fontSize: 13, color: "rgba(255,255,255,0.4)" },
  summaryRow: { flexDirection: "row", gap: 10, paddingHorizontal: 24, paddingTop: 16 },
  summaryCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 6,
  },
  summaryLabel: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  summaryValue: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  list: { paddingHorizontal: 24, paddingBottom: 24, paddingTop: 14, gap: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 12,
  },
  rowFocused: {
    backgroundColor: "rgba(245,166,35,0.08)",
    borderColor: Colors.ACCENT,
    transform: [{ scale: 1.01 }],
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  dotPaid: { backgroundColor: "#22c55e" },
  dotUnpaid: { backgroundColor: "#ef4444" },
  rowLeft: { flex: 1 },
  rowDesc: { fontSize: 14, fontFamily: "Inter_500Medium", color: "#fff" },
  rowDescFocused: { color: Colors.ACCENT },
  rowDate: { fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 },
  rowDateFocused: { color: "rgba(255,255,255,0.55)" },
  amount: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  amountFocused: { color: Colors.ACCENT },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  badgePaid: { backgroundColor: "rgba(34,197,94,0.1)", borderColor: "rgba(34,197,94,0.2)" },
  badgeUnpaid: { backgroundColor: "rgba(239,68,68,0.1)", borderColor: "rgba(239,68,68,0.2)" },
  badgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  badgeTextPaid: { color: "#22c55e" },
  badgeTextUnpaid: { color: "#ef4444" },
});
