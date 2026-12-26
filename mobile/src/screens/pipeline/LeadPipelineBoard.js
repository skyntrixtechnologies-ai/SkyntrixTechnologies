import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { adminGet, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Card, Loading, SearchInput } from "../../components/Ui";
import { colors, fonts, TAB_BAR_CLEARANCE } from "../../theme/colors";
import { ALL_STAGES, formatMoney } from "../../utils/pipeline";

const COLUMN_WIDTH = 230;

// Moving a card between stages is done by tap -> action sheet (not drag),
// a deliberate choice for touch screens: dragging a card across a
// horizontally-scrolling board is unreliable on a phone, and a picker
// reaches every stage in one tap regardless of how far away it is.
export default function LeadPipelineBoard({ navigation }) {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [board, setBoard] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBoard = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const res = await adminGet("/leads/admin/pipeline/board", { search });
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

  const moveLead = (lead) => {
    const buttons = ALL_STAGES.filter((s) => s.value !== lead.status).map((s) => ({
      text: s.label,
      onPress: async () => {
        try {
          await adminPut(`/leads/admin/${lead._id}/status`, { status: s.value });
          toast.ok(`Moved to ${s.label}`);
          fetchBoard(true);
        } catch (e) {
          toast.error(e.message);
        }
      },
    }));
    buttons.push({ text: "Cancel", style: "cancel" });
    Alert.alert(lead.name, "Move to which stage?", buttons);
  };

  if (loading) return <Loading />;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <SearchInput value={search} onChangeText={setSearch} placeholder="Search name, company, service" />
        {summary ? (
          <Text style={styles.summaryText}>
            {summary.totalCount} leads · {formatMoney(summary.totalValue)} in pipeline · {summary.overdueCount} overdue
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
            {col.value ? <Text style={styles.columnValue}>{formatMoney(col.value)}</Text> : null}
            <ScrollView style={{ maxHeight: 520 }} contentContainerStyle={{ gap: 8, paddingTop: 8, paddingBottom: TAB_BAR_CLEARANCE }}>
              {col.leads.map((lead) => {
                const overdue = lead.dueDate && new Date(lead.dueDate) < new Date();
                return (
                  <Pressable key={lead._id} onPress={() => navigation.navigate("Leads", { screen: "LeadDetail", params: { id: lead._id } })}>
                    <Card style={styles.leadCard}>
                      <Text style={styles.leadName} numberOfLines={1}>{lead.name}</Text>
                      {lead.company ? <Text style={styles.leadMuted} numberOfLines={1}>{lead.company}</Text> : null}
                      {lead.dealValue ? <Text style={styles.leadValue}>{formatMoney(lead.dealValue)}</Text> : null}
                      {overdue ? <Text style={styles.overdue}>Overdue</Text> : null}
                      <Pressable onPress={() => moveLead(lead)} style={styles.moveBtn}>
                        <Text style={styles.moveBtnText}>Move →</Text>
                      </Pressable>
                    </Card>
                  </Pressable>
                );
              })}
              {col.leads.length === 0 ? <Text style={styles.emptyCol}>No leads</Text> : null}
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
  columnValue: { fontSize: 11, color: colors.primary, fontFamily: fonts.sansSemiBold, marginTop: 2 },
  leadCard: { padding: 10 },
  leadName: { fontSize: 13, fontFamily: fonts.sansBold, color: colors.ink },
  leadMuted: { fontSize: 11, color: colors.inkMuted, fontFamily: fonts.sans, marginTop: 1 },
  leadValue: { fontSize: 12, color: colors.primary, fontFamily: fonts.sansSemiBold, marginTop: 4 },
  overdue: { fontSize: 10, color: colors.danger, fontFamily: fonts.sansSemiBold, marginTop: 4 },
  moveBtn: { marginTop: 8, alignSelf: "flex-start" },
  moveBtnText: { fontSize: 11, color: colors.secondary, fontFamily: fonts.sansSemiBold },
  emptyCol: { fontSize: 11, color: colors.inkFaint, fontFamily: fonts.sans, textAlign: "center", paddingVertical: 10 },
});
