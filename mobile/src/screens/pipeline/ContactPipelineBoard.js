import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { adminGet } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Card, Loading, SearchInput } from "../../components/Ui";
import { colors, fonts, TAB_BAR_CLEARANCE } from "../../theme/colors";
import { formatMoney } from "../../utils/pipeline";

const COLUMN_WIDTH = 230;

// Mirrors the web admin: this board is read + tap-through only (no stage
// drag/tap-move) because pipelineStage here is auto-derived from whether a
// requirement/quotation/invoice exists for the contact, not hand-set.
export default function ContactPipelineBoard({ navigation }) {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [board, setBoard] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBoard = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const res = await adminGet("/lead-contacts/pipeline-board", { search });
        setBoard(res.data?.board || []);
        setSummary(res.data?.summary);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setLoading(false);
      }
    },
    [search, toast]
  );

  useEffect(() => {
    fetchBoard(false);
  }, [fetchBoard]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => fetchBoard(true));
    return unsub;
  }, [navigation, fetchBoard]);

  if (loading) return <Loading />;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <SearchInput value={search} onChangeText={setSearch} placeholder="Search business, mobile" />
        {summary ? (
          <Text style={styles.summaryText}>
            {summary.totalCount} contacts · {summary.quotationCount} quoted · {summary.invoiceCount} invoiced · {formatMoney(summary.estimatedValue)} estimated
          </Text>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ padding: 16, gap: 12 }}>
        {board.map((col) => (
          <View key={col.stage} style={[styles.column, { width: COLUMN_WIDTH }]}>
            <View style={styles.columnHeader}>
              <Text style={styles.columnTitle} numberOfLines={1}>{col.label}</Text>
              <View style={styles.countBadge}><Text style={styles.countText}>{col.count}</Text></View>
            </View>
            <ScrollView style={{ maxHeight: 520 }} contentContainerStyle={{ gap: 8, paddingTop: 8, paddingBottom: TAB_BAR_CLEARANCE }}>
              {col.contacts.map((c) => (
                <Pressable
                  key={c._id}
                  onPress={() => navigation.navigate("LeadContacts", { screen: "LeadContactDetail", params: { id: c._id } })}
                >
                  <Card style={styles.card}>
                    <Text style={styles.name} numberOfLines={1}>{c.businessName}</Text>
                    {c.contactPerson ? <Text style={styles.muted} numberOfLines={1}>{c.contactPerson}</Text> : null}
                    <View style={{ flexDirection: "row", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                      {c.requirement ? <View style={styles.chip}><Text style={styles.chipText}>Requirement</Text></View> : null}
                      {c.quotation ? <View style={styles.chip}><Text style={styles.chipText}>Quotation</Text></View> : null}
                      {c.invoice ? <View style={styles.chip}><Text style={styles.chipText}>Invoice</Text></View> : null}
                    </View>
                    {c.quotation?.totalAmount ? <Text style={styles.value}>{formatMoney(c.quotation.totalAmount)}</Text> : null}
                  </Card>
                </Pressable>
              ))}
              {col.contacts.length === 0 ? <Text style={styles.emptyCol}>No contacts</Text> : null}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryText: { fontSize: 12, color: colors.inkMuted, fontFamily: fonts.sans, marginTop: 8 },
  column: { backgroundColor: colors.base, borderRadius: 14, padding: 10 },
  columnHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  columnTitle: { flex: 1, fontSize: 13, fontFamily: fonts.sansBold, color: colors.ink },
  countBadge: { backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 6 },
  countText: { fontSize: 11, fontFamily: fonts.sansSemiBold, color: colors.inkMuted },
  card: { padding: 10 },
  name: { fontSize: 13, fontFamily: fonts.sansBold, color: colors.ink },
  muted: { fontSize: 11, color: colors.inkMuted, fontFamily: fonts.sans, marginTop: 1 },
  chip: { backgroundColor: colors.primaryLight, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 },
  chipText: { fontSize: 9.5, color: colors.primary, fontFamily: fonts.sansSemiBold },
  value: { fontSize: 12, color: colors.primary, fontFamily: fonts.sansSemiBold, marginTop: 6 },
  emptyCol: { fontSize: 11, color: colors.inkFaint, fontFamily: fonts.sans, textAlign: "center", paddingVertical: 10 },
});
