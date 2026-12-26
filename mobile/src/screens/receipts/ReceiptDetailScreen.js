import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { adminGet, adminPost } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Loading } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { formatMoney } from "../../utils/pipeline";
import { openReceiptPdf } from "../../utils/pdf";
import { handleSendResult } from "../../utils/whatsapp";

export default function ReceiptDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { toast } = useToast();

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminGet(`/receipts/${id}`);
      setReceipt(res.data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    navigation.setOptions({ title: receipt?.receiptNumber || "Receipt" });
  }, [navigation, receipt?.receiptNumber]);

  const regenerate = async () => {
    setBusy("regen");
    try {
      await adminPost(`/receipts/${id}/regenerate`);
      toast.ok("Receipt regenerated");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  const resend = async () => {
    setBusy("resend");
    try {
      const res = await adminPost(`/receipts/${id}/resend`, { channel: "whatsapp" });
      await handleSendResult(res, toast, { successMsg: "Receipt sent" });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  const downloadPdf = async () => {
    setBusy("download");
    try {
      await openReceiptPdf(receipt);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  if (loading) return <Screen><Loading /></Screen>;
  if (!receipt) return <Screen><Text style={{ fontFamily: fonts.sans }}>Receipt not found.</Text></Screen>;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Card style={styles.card}>
          <Text style={styles.name}>{receipt.clientName}</Text>
          <Text style={styles.muted}>{receipt.businessName}</Text>
          <Text style={styles.muted}>Invoice {receipt.invoiceNumber}{receipt.quotationNumber ? ` · ${receipt.quotationNumber}` : ""}</Text>
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Amount received</Text>
            <Text style={styles.amountValue}>{formatMoney(receipt.amountReceived)}</Text>
          </View>
          <Text style={styles.muted}>Paid on {new Date(receipt.paidOn).toLocaleDateString()}</Text>
          {receipt.transactionId ? <Text style={styles.muted}>Ref: {receipt.transactionId}</Text> : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Project payment summary</Text>
          <View style={styles.summaryRow}><Text style={styles.muted}>Project total</Text><Text style={styles.summaryValue}>{formatMoney(receipt.projectTotal)}</Text></View>
          <View style={styles.summaryRow}><Text style={styles.muted}>Previous payments</Text><Text style={styles.summaryValue}>{formatMoney(receipt.previousPayments)}</Text></View>
          <View style={styles.summaryRow}><Text style={styles.muted}>Total paid till date</Text><Text style={[styles.summaryValue, { color: colors.success }]}>{formatMoney(receipt.totalPaidTillDate)}</Text></View>
          <View style={styles.summaryRow}><Text style={styles.muted}>Remaining balance</Text><Text style={[styles.summaryValue, { color: Number(receipt.remainingBalance) > 0 ? colors.danger : colors.success }]}>{formatMoney(receipt.remainingBalance)}</Text></View>
        </Card>

        <View style={styles.actionsGrid}>
          <Button title={busy === "download" ? "Opening..." : "Download PDF"} variant="secondary" loading={busy === "download"} onPress={downloadPdf} style={styles.actionBtn} />
          <Button title={busy === "resend" ? "Sending..." : "Send WhatsApp"} loading={busy === "resend"} onPress={resend} style={styles.actionBtn} />
          <Button title={busy === "regen" ? "Regenerating..." : "Regenerate"} variant="ghost" loading={busy === "regen"} onPress={regenerate} style={styles.actionBtn} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  name: { fontSize: 18, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, marginTop: 2, fontFamily: fonts.sans },
  amountBox: { marginTop: 12, marginBottom: 6, backgroundColor: colors.base, borderRadius: 10, padding: 12 },
  amountLabel: { fontSize: 11, color: colors.inkFaint, fontFamily: fonts.sans },
  amountValue: { fontSize: 20, color: colors.primary, fontFamily: fonts.displayExtraBold, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginBottom: 10 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  summaryValue: { fontSize: 13, fontFamily: fonts.sansSemiBold, color: colors.ink },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionBtn: { flexGrow: 1, minWidth: "45%" },
});
