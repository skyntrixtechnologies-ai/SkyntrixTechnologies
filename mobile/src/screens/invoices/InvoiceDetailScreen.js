import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminDelete, adminGet, adminPost } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Field, Loading, StatusBadge, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { can } from "../../utils/permissions";
import { formatMoney } from "../../utils/pipeline";
import { openInvoicePdf } from "../../utils/pdf";
import { handleSendResult } from "../../utils/whatsapp";

const TYPE_LABEL = { advance: "Advance Invoice", partial: "Milestone Invoice", final: "Final Invoice", full: "Full Payment Invoice", custom: "Custom Invoice" };
const PAYMENT_METHODS = [
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "upi", label: "UPI" },
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "card", label: "Card" },
  { value: "other", label: "Other" },
];

export default function InvoiceDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { admin } = useAuth();
  const { toast } = useToast();
  const canDelete = can(admin, "delete");
  const isAdminsOnly = admin?.role === "super-admin" || admin?.role === "admin";

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [recording, setRecording] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("bank_transfer");
  const [payReference, setPayReference] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminGet(`/invoices/${id}`);
      setInvoice(res.data);
      setPayMethod(res.data?.paymentMethod || "bank_transfer");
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
    navigation.setOptions({ title: invoice?.invoiceNumber || "Invoice" });
  }, [navigation, invoice?.invoiceNumber]);

  const runAction = async (key, fn, successMsg) => {
    setBusy(key);
    try {
      await fn();
      toast.ok(successMsg);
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
      const res = await adminPost(`/invoices/${id}/resend`, { channel: "whatsapp" });
      await handleSendResult(res, toast, { successMsg: "Invoice sent" });
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };
  const markPaid = () =>
    Alert.alert("Mark as paid", "Record the full remaining balance as paid?", [
      { text: "Cancel", style: "cancel" },
      { text: "Mark Paid", onPress: () => runAction("markPaid", () => adminPost(`/invoices/${id}/mark-paid`, { method: payMethod }), "Invoice marked as paid") },
    ]);
  const cancelInvoice = () =>
    Alert.alert("Cancel invoice", "This invoice will be marked cancelled. This can't be undone.", [
      { text: "No", style: "cancel" },
      { text: "Cancel invoice", style: "destructive", onPress: () => runAction("cancel", () => adminPost(`/invoices/${id}/cancel`), "Invoice cancelled") },
    ]);
  const generateReceipt = () => runAction("receipt", () => adminPost("/receipts/generate", { invoiceId: id }), "Receipt generated");
  const duplicateInvoice = () => runAction("duplicate", () => adminPost(`/invoices/${id}/duplicate`), "Duplicate draft created");

  const submitPayment = () => {
    const amount = Number(payAmount);
    if (!amount || amount <= 0) {
      toast.error("Enter a valid payment amount.");
      return;
    }
    runAction("payment", () => adminPost(`/invoices/${id}/payments`, { amount, method: payMethod, reference: payReference.trim() }), "Payment recorded").then(() => {
      setRecording(false);
      setPayAmount("");
      setPayReference("");
    });
  };

  const downloadPdf = async () => {
    setBusy("download");
    try {
      await openInvoicePdf(invoice);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  const confirmDelete = () => {
    Alert.alert("Delete invoice", `Remove ${invoice.invoiceNumber}? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await adminDelete(`/invoices/${id}`);
            toast.ok("Invoice deleted");
            navigation.goBack();
          } catch (e) {
            toast.error(e.message);
          }
        },
      },
    ]);
  };

  if (loading) return <Screen><Loading /></Screen>;
  if (!invoice) return <Screen><Text style={{ fontFamily: fonts.sans }}>Invoice not found.</Text></Screen>;

  const notCancelled = invoice.status !== "cancelled";
  const canRecordPayment = isAdminsOnly && notCancelled && Number(invoice.balanceDue) > 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Card style={styles.card}>
          <Text style={styles.name}>{invoice.clientName}</Text>
          <Text style={styles.muted}>{invoice.businessName}</Text>
          <Text style={styles.muted}>{invoice.mobile}{invoice.email ? ` · ${invoice.email}` : ""}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <StatusBadge value={invoice.status} />
            <StatusBadge value={invoice.paymentStatus} />
          </View>
          <Text style={styles.label}>{TYPE_LABEL[invoice.type] || invoice.type} · {invoice.projectName}</Text>

          <View style={styles.amountRow}>
            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Total</Text>
              <Text style={styles.amountValue}>{formatMoney(invoice.totalAmount)}</Text>
            </View>
            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Paid</Text>
              <Text style={[styles.amountValue, { color: colors.success }]}>{formatMoney(invoice.amountPaid)}</Text>
            </View>
            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Balance</Text>
              <Text style={[styles.amountValue, { color: Number(invoice.balanceDue) > 0 ? colors.danger : colors.success }]}>{formatMoney(invoice.balanceDue)}</Text>
            </View>
          </View>
        </Card>

        {invoice.items?.length ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Items</Text>
            {invoice.items.map((it, i) => (
              <View key={i} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{it.name}</Text>
                  <Text style={styles.muted}>{it.quantity} × {formatMoney(it.unitPrice)}</Text>
                </View>
                <Text style={styles.itemAmount}>{formatMoney(it.amount)}</Text>
              </View>
            ))}
          </Card>
        ) : null}

        {invoice.payments?.length ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Payments</Text>
            {invoice.payments.map((p, i) => (
              <View key={p._id || i} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{String(p.method || "").replace(/_/g, " ")}</Text>
                  <Text style={styles.muted}>{new Date(p.paidOn).toLocaleDateString()}{p.reference ? ` · ${p.reference}` : ""}</Text>
                </View>
                <Text style={styles.itemAmount}>{formatMoney(p.amount)}</Text>
              </View>
            ))}
          </Card>
        ) : null}

        <View style={styles.actionsGrid}>
          {invoice.status === "draft" ? (
            <Button title="Edit" variant="secondary" onPress={() => navigation.navigate("InvoiceForm", { invoice })} style={styles.actionBtn} />
          ) : null}
          <Button title={busy === "resend" ? "Sending..." : "Send"} loading={busy === "resend"} onPress={resend} style={styles.actionBtn} />
          <Button title={busy === "download" ? "Opening..." : "Download PDF"} variant="secondary" loading={busy === "download"} onPress={downloadPdf} style={styles.actionBtn} />
          <Button title={busy === "duplicate" ? "Duplicating..." : "Duplicate"} variant="secondary" loading={busy === "duplicate"} onPress={duplicateInvoice} style={styles.actionBtn} />
          {canRecordPayment ? (
            <Button title="Record payment" onPress={() => setRecording((v) => !v)} style={styles.actionBtn} />
          ) : null}
          {isAdminsOnly && notCancelled && Number(invoice.balanceDue) > 0 ? (
            <Button title={busy === "markPaid" ? "Marking..." : "Mark paid"} loading={busy === "markPaid"} onPress={markPaid} style={styles.actionBtn} />
          ) : null}
          {invoice.paymentStatus === "paid" ? (
            <Button title={busy === "receipt" ? "Generating..." : "Generate receipt"} loading={busy === "receipt"} onPress={generateReceipt} style={styles.actionBtn} />
          ) : null}
          {isAdminsOnly && notCancelled ? (
            <Button title="Cancel invoice" variant="ghost" onPress={cancelInvoice} style={styles.actionBtn} />
          ) : null}
        </View>

        {recording ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Record a payment</Text>
            <Field label="Amount (₹)" required><TextField value={payAmount} onChangeText={setPayAmount} keyboardType="numeric" placeholder={`Up to ${formatMoney(invoice.balanceDue)}`} /></Field>
            <Field label="Method">
              <View style={styles.pickerWrap}>
                <Picker selectedValue={payMethod} onValueChange={setPayMethod}>
                  {PAYMENT_METHODS.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
                </Picker>
              </View>
            </Field>
            <Field label="Reference / transaction ID"><TextField value={payReference} onChangeText={setPayReference} /></Field>
            <Button title={busy === "payment" ? "Recording..." : "Save payment"} loading={busy === "payment"} onPress={submitPayment} />
          </Card>
        ) : null}

        {canDelete && invoice.status === "draft" ? <Button title="Delete invoice" variant="ghost" onPress={confirmDelete} style={{ marginTop: 6 }} /> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  name: { fontSize: 18, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, marginTop: 2, fontFamily: fonts.sans },
  label: { fontSize: 13, color: colors.ink, marginTop: 10, fontFamily: fonts.sansSemiBold },
  amountRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  amountBox: { flex: 1, backgroundColor: colors.base, borderRadius: 10, padding: 10, alignItems: "center" },
  amountLabel: { fontSize: 10, color: colors.inkFaint, fontFamily: fonts.sans },
  amountValue: { fontSize: 14, color: colors.ink, fontFamily: fonts.displayExtraBold, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginBottom: 10 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
  itemName: { fontSize: 13, fontFamily: fonts.sansSemiBold, color: colors.ink },
  itemAmount: { fontSize: 13, fontFamily: fonts.sansBold, color: colors.ink, marginLeft: 10 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  actionBtn: { flexGrow: 1, minWidth: "45%" },
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
});
