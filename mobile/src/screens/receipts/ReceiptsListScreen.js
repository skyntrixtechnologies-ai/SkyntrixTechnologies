import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { adminGet } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Card, EmptyState, Loading, Pagination, PageHeader, SearchInput } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { formatMoney } from "../../utils/pipeline";

export default function ReceiptsListScreen({ navigation }) {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const [listRes, statsRes] = await Promise.all([
          adminGet("/receipts", { search, page, limit: 15 }),
          adminGet("/receipts/stats"),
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
    [search, page, toast]
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => fetchData(true));
    return unsub;
  }, [navigation, fetchData]);

  if (loading) return <Screen topInset><Loading /></Screen>;

  return (
    <Screen topInset padded={false}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <PageHeader title="Receipts" subtitle="Payment receipts generated against invoices." />
        {stats ? (
          <View style={styles.statsRow}>
            <Card style={styles.statCard}><Text style={styles.statValue}>{stats.total}</Text><Text style={styles.muted}>Total</Text></Card>
            <Card style={styles.statCard}><Text style={styles.statValue}>{formatMoney(stats.totalReceived)}</Text><Text style={styles.muted}>Received</Text></Card>
            <Card style={styles.statCard}><Text style={styles.statValue}>{stats.monthCount}</Text><Text style={styles.muted}>This month</Text></Card>
          </View>
        ) : null}
        <SearchInput value={search} onChangeText={(v) => { setSearch(v); setPage(1); }} placeholder="Search client, receipt no." />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(true); }} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState title="No receipts yet" hint="Generate one from a fully-paid invoice." />}
        ListFooterComponent={<Pagination meta={meta} onPrev={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => p + 1)} />}
        renderItem={({ item }) => (
          <Card>
            <Pressable onPress={() => navigation.navigate("ReceiptDetail", { id: item._id })}>
              <Text style={styles.name}>{item.receiptNumber}</Text>
              <Text style={styles.muted}>{item.clientName}{item.invoiceNumber ? ` · ${item.invoiceNumber}` : ""}</Text>
              <Text style={styles.value}>{formatMoney(item.amountReceived)}</Text>
              <Text style={styles.muted}>{new Date(item.paidOn).toLocaleDateString()}</Text>
            </Pressable>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  statCard: { flex: 1, padding: 12, alignItems: "center" },
  statValue: { fontSize: 13, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, fontFamily: fonts.sans },
  name: { fontSize: 15, fontFamily: fonts.sansBold, color: colors.ink },
  value: { fontSize: 14, color: colors.primary, fontFamily: fonts.sansSemiBold, marginTop: 4 },
});
