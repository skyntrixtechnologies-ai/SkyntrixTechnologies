import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { adminDelete, adminGet, adminPost } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Loading, StatusBadge, TextField, Field } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { can } from "../../utils/permissions";
import { formatMoney } from "../../utils/pipeline";
import { openQuotationPdf } from "../../utils/pdf";
import { handleSendResult } from "../../utils/whatsapp";

export default function QuotationDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { admin } = useAuth();
  const { toast } = useToast();
  const canDelete = can(admin, "delete");

  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminGet(`/quotations/${id}`);
      setQuotation(res.data);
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
    navigation.setOptions({ title: quotation?.quotationNumber || "Quotation" });
  }, [navigation, quotation?.quotationNumber]);

  const runAction = async (key, fn, successMsg) => {
    setBusy(key);
    try {
      await fn();
      toast.ok(successMsg);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  const resend = async () => {
    setBusy("resend");
    try {
      const res = await adminPost(`/quotations/${id}/resend`);
      await handleSendResult(res, toast, { successMsg: "Quotation resent on WhatsApp" });
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };
  const approve = () => runAction("approve", () => adminPost(`/quotations/${id}/approve`), "Quotation approved");
  const submitReject = () => {
    if (!reason.trim()) {
      toast.error("A rejection reason is required.");
      return;
    }
    runAction("reject", () => adminPost(`/quotations/${id}/reject`, { reason: reason.trim() }), "Quotation rejected").then(() => {
      setRejecting(false);
      setReason("");
    });
  };

  const downloadPdf = async () => {
    setBusy("download");
    try {
      await openQuotationPdf(quotation);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  };

  const confirmDelete = () => {
    Alert.alert("Delete quotation", `Remove ${quotation.quotationNumber}? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await adminDelete(`/quotations/${id}`);
            toast.ok("Quotation deleted");
            navigation.goBack();
          } catch (e) {
            toast.error(e.message);
          }
        },
      },
    ]);
  };

  if (loading) return <Screen><Loading /></Screen>;
  if (!quotation) return <Screen><Text style={{ fontFamily: fonts.sans }}>Quotation not found.</Text></Screen>;

  const pending = quotation.acceptanceStatus === "pending";

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Card style={styles.card}>
          <Text style={styles.name}>{quotation.clientName}</Text>
          <Text style={styles.muted}>{quotation.businessName}</Text>
          <Text style={styles.muted}>{quotation.mobile}{quotation.email ? ` · ${quotation.email}` : ""}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <StatusBadge value={quotation.status} />
            <StatusBadge value={quotation.acceptanceStatus} />
          </View>
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>Total amount</Text>
            <Text style={styles.amountValue}>{formatMoney(quotation.totalAmount)}</Text>
          </View>
          <Text style={styles.label}>Project</Text>
          <Text style={styles.message}>{quotation.projectName}</Text>
          {quotation.projectDescription ? <Text style={styles.muted}>{quotation.projectDescription}</Text> : null}
        </Card>

        {quotation.services?.length ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Services</Text>
            {quotation.services.map((s, i) => (
              <View key={i} style={styles.serviceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceName}>{s.name}</Text>
                  {s.description ? <Text style={styles.muted}>{s.description}</Text> : null}
                </View>
                <Text style={styles.serviceAmount}>{formatMoney(s.amount)}</Text>
              </View>
            ))}
          </Card>
        ) : null}

        <View style={styles.actionsGrid}>
          {quotation.status === "draft" ? (
            <Button title="Edit" variant="secondary" onPress={() => navigation.navigate("QuotationForm", { quotation })} style={styles.actionBtn} />
          ) : null}
          <Button title={busy === "resend" ? "Sending..." : "Send WhatsApp"} loading={busy === "resend"} onPress={resend} style={styles.actionBtn} />
          <Button title={busy === "download" ? "Opening..." : "Download PDF"} variant="secondary" loading={busy === "download"} onPress={downloadPdf} style={styles.actionBtn} />
          {pending ? (
            <Button title={busy === "approve" ? "Approving..." : "Approve"} loading={busy === "approve"} onPress={approve} style={styles.actionBtn} />
          ) : null}
          {pending ? (
            <Button title="Reject" variant="ghost" onPress={() => setRejecting((v) => !v)} style={styles.actionBtn} />
          ) : null}
          {quotation.acceptanceStatus === "accepted" ? (
            <Button
              title="Create Invoice"
              variant="secondary"
              onPress={() => navigation.navigate("Invoices", { screen: "InvoiceForm", params: { quotation } })}
              style={styles.actionBtn}
            />
          ) : null}
        </View>

        {rejecting ? (
          <Card style={styles.card}>
            <Field label="Rejection reason" required>
              <TextField value={reason} onChangeText={setReason} multiline numberOfLines={3} placeholder="Why is this being rejected?" />
            </Field>
            <Button title={busy === "reject" ? "Submitting..." : "Submit rejection"} variant="danger" loading={busy === "reject"} onPress={submitReject} />
          </Card>
        ) : null}

        {quotation.rejectionReason ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Rejection reason</Text>
            <Text style={styles.message}>{quotation.rejectionReason}</Text>
          </Card>
        ) : null}

        {canDelete ? <Button title="Delete quotation" variant="ghost" onPress={confirmDelete} style={{ marginTop: 6 }} /> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  name: { fontSize: 18, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, marginTop: 2, fontFamily: fonts.sans },
  amountBox: { marginTop: 12, backgroundColor: colors.base, borderRadius: 10, padding: 12 },
  amountLabel: { fontSize: 11, color: colors.inkFaint, fontFamily: fonts.sans },
  amountValue: { fontSize: 20, color: colors.primary, fontFamily: fonts.displayExtraBold, marginTop: 2 },
  label: { fontSize: 11, color: colors.inkFaint, marginTop: 12, marginBottom: 2, fontFamily: fonts.sans },
  message: { fontSize: 13, color: colors.ink, lineHeight: 19, fontFamily: fonts.sans },
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginBottom: 10 },
  serviceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
  serviceName: { fontSize: 13, fontFamily: fonts.sansSemiBold, color: colors.ink },
  serviceAmount: { fontSize: 13, fontFamily: fonts.sansBold, color: colors.ink, marginLeft: 10 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  actionBtn: { flexGrow: 1, minWidth: "45%" },
});
