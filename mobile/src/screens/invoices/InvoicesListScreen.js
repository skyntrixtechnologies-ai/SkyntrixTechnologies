import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { adminDelete, adminGet } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Card, EmptyState, IconButton, Loading, Pagination, PageHeader, SearchInput, StatusBadge } from "../../components/Ui";
import Screen from "../../components/Screen";
import Icon from "../../components/Icon";
import { colors, fonts } from "../../theme/colors";
import { can } from "../../utils/permissions";
import { formatMoney } from "../../utils/pipeline";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
];

const TYPE_LABEL = { advance: "Advance", partial: "Milestone", final: "Final", full: "Full Payment", custom: "Custom" };

export default function InvoicesListScreen({ navigation }) {
  const { admin } = useAuth();
  const { toast } = useToast();
  const canDelete = can(admin, "delete");

  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const [listRes, statsRes] = await Promise.all([
          adminGet("/invoices", { search, status: status === "all" ? undefined : status, page, limit: 15 }),
          adminGet("/invoices/stats"),
        ]);
        setRows(listRes.data || []);
        setMeta(listRes.meta);
        setStats(statsRes.data);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, status, page, toast]
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => fetchData(true));
    return unsub;
  }, [navigation, fetchData]);

  const confirmDelete = (row) => {
    Alert.alert("Delete invoice", `Remove ${row.invoiceNumber}? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await adminDelete(`/invoices/${row._id}`);
            toast.ok("Invoice deleted");
            fetchData(true);
          } catch (e) {
            toast.error(e.message);
          }
        },
      },
    ]);
  };

  if (loading) return <Screen topInset><Loading /></Screen>;

  return (
    <Screen topInset padded={false}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <PageHeader title="Invoices" subtitle="Bill clients and track payments." />
        {stats ? (
          <View style={styles.statsRow}>
            <Card style={styles.statCard}><Text style={styles.statValue}>{stats.total}</Text><Text style={styles.muted}>Total</Text></Card>
            <Card style={styles.statCard}><Text style={styles.statValue}>{formatMoney(stats.outstandingValue)}</Text><Text style={styles.muted}>Outstanding</Text></Card>
            <Card style={styles.statCard}><Text style={styles.statValue}>{stats.overdue}</Text><Text style={styles.muted}>Overdue</Text></Card>
          </View>
        ) : null}
        <SearchInput value={search} onChangeText={(v) => { setSearch(v); setPage(1); }} placeholder="Search client, project, invoice no." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {STATUS_FILTERS.map((f) => (
              <Pressable key={f.value} onPress={() => { setStatus(f.value); setPage(1); }} style={[styles.chip, status === f.value && styles.chipActive]}>
                <Text style={[styles.chipText, status === f.value && styles.chipTextActive]}>{f.label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 10, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(true); }} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState title="No invoices yet" />}
        ListFooterComponent={<Pagination meta={meta} onPrev={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => p + 1)} />}
        renderItem={({ item }) => (
          <Card>
            <Pressable onPress={() => navigation.navigate("InvoiceDetail", { id: item._id })}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.invoiceNumber}</Text>
                  <Text style={styles.muted}>{item.clientName} · {TYPE_LABEL[item.type] || item.type}</Text>
                  <Text style={styles.value}>{formatMoney(item.totalAmount)} · Balance {formatMoney(item.balanceDue)}</Text>
                  <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                    <StatusBadge value={item.status} />
                    <StatusBadge value={item.paymentStatus === "partial" ? "partial" : item.paymentStatus} />
                  </View>
                </View>
                {canDelete ? <IconButton icon="trash" tone="danger" onPress={() => confirmDelete(item)} /> : null}
              </View>
            </Pressable>
          </Card>
        )}
      />

      <Pressable style={styles.fab} onPress={() => navigation.navigate("InvoiceForm", {})}>
        <Icon name="plus" size={18} color={colors.white} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  statCard: { flex: 1, padding: 12, alignItems: "center" },
  statValue: { fontSize: 13, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, fontFamily: fonts.sans },
  name: { fontSize: 15, fontFamily: fonts.sansBold, color: colors.ink },
  value: { fontSize: 12, color: colors.primary, fontFamily: fonts.sansSemiBold, marginTop: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontFamily: fonts.sansSemiBold, color: colors.inkMuted },
  chipTextActive: { color: colors.white },
  fab: {
    position: "absolute", right: 20, bottom: 24,
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
    elevation: 4, shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
});
