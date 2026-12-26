import { useLayoutEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminPost, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Field, IconButton, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { formatMoney } from "../../utils/pipeline";

const TYPES = [
  { value: "advance", label: "Advance Invoice (50%)" },
  { value: "partial", label: "Milestone Invoice (30%)" },
  { value: "final", label: "Final Invoice (20%)" },
  { value: "full", label: "Full Payment Invoice" },
  { value: "custom", label: "Custom Invoice" },
];

const PAYMENT_METHODS = [
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "upi", label: "UPI" },
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "card", label: "Card" },
  { value: "other", label: "Other" },
];

const DISCOUNT_TYPES = [
  { value: "flat", label: "Flat (₹)" },
  { value: "percent", label: "Percent (%)" },
];

export default function InvoiceFormScreen({ route, navigation }) {
  const existing = route.params?.invoice || null;
  const quotation = route.params?.quotation || null;
  const isEdit = !!existing;
  const { toast } = useToast();

  const [form, setForm] = useState({
    type: existing?.type || "advance",
    clientName: existing?.clientName || quotation?.clientName || "",
    businessName: existing?.businessName || quotation?.businessName || "",
    mobile: existing?.mobile || quotation?.mobile || "",
    email: existing?.email || quotation?.email || "",
    billingAddress: existing?.billingAddress || "",
    gstin: existing?.gstin || quotation?.gstNumber || "",
    projectName: existing?.projectName || quotation?.projectName || "",
    projectDescription: existing?.projectDescription || quotation?.projectDescription || "",
    discount: existing?.discount != null ? String(existing.discount) : "0",
    discountType: existing?.discountType || "flat",
    taxRate: existing?.taxRate != null ? String(existing.taxRate) : "0",
    dueDate: existing?.dueDate ? existing.dueDate.slice(0, 10) : "",
    paymentMethod: existing?.paymentMethod || "bank_transfer",
    notes: existing?.notes || "",
  });
  const [items, setItems] = useState(
    existing?.items?.length
      ? existing.items.map((it) => ({ name: it.name, description: it.description || "", quantity: String(it.quantity ?? 1), unitPrice: String(it.unitPrice ?? 0) }))
      : quotation?.services?.length
        ? quotation.services.map((s) => ({ name: s.name, description: s.description || "", quantity: "1", unitPrice: String(s.amount || 0) }))
        : []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Invoice" : "New Invoice" });
  }, [navigation, isEdit]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const addItem = () => setItems((s) => [...s, { name: "", description: "", quantity: "1", unitPrice: "" }]);
  const removeItem = (i) => setItems((s) => s.filter((_, idx) => idx !== i));
  const setItemField = (i, key, value) => setItems((s) => s.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  const subtotal = useMemo(() => items.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0), [items]);
  const discountAmount = useMemo(() => {
    const d = Number(form.discount) || 0;
    return form.discountType === "percent" ? (subtotal * d) / 100 : d;
  }, [subtotal, form.discount, form.discountType]);
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = (taxable * (Number(form.taxRate) || 0)) / 100;
  const estimatedTotal = taxable + taxAmount;

  const save = async () => {
    if (!form.clientName.trim() || !form.mobile.trim() || !form.projectName.trim()) {
      setError("Client name, mobile, and project name are required.");
      return;
    }
    const cleanedItems = items.filter((it) => it.name.trim()).map((it) => ({
      name: it.name.trim(),
      description: it.description.trim(),
      quantity: Number(it.quantity) || 1,
      unitPrice: Number(it.unitPrice) || 0,
    }));
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        discount: Number(form.discount) || 0,
        taxRate: Number(form.taxRate) || 0,
        items: cleanedItems,
        quotationId: quotation?._id || existing?.quotationId,
        contactId: quotation?.contactId || existing?.contactId,
      };
      if (isEdit) await adminPut(`/invoices/${existing._id}`, payload);
      else await adminPost("/invoices", payload);
      toast.ok(isEdit ? "Invoice updated" : "Invoice created");
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Field label="Invoice type">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={form.type} onValueChange={(v) => setField("type", v)}>
                {TYPES.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
              </Picker>
            </View>
          </Field>

          <Text style={styles.sectionTitle}>Client</Text>
          <Field label="Client name" required><TextField value={form.clientName} onChangeText={(v) => setField("clientName", v)} /></Field>
          <Field label="Business name"><TextField value={form.businessName} onChangeText={(v) => setField("businessName", v)} /></Field>
          <Field label="Mobile" required><TextField value={form.mobile} onChangeText={(v) => setField("mobile", v)} keyboardType="phone-pad" /></Field>
          <Field label="Email"><TextField value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" autoCapitalize="none" /></Field>
          <Field label="Billing address"><TextField value={form.billingAddress} onChangeText={(v) => setField("billingAddress", v)} multiline numberOfLines={2} /></Field>
          <Field label="GSTIN"><TextField value={form.gstin} onChangeText={(v) => setField("gstin", v)} autoCapitalize="none" /></Field>

          <Text style={styles.sectionTitle}>Project</Text>
          <Field label="Project name" required><TextField value={form.projectName} onChangeText={(v) => setField("projectName", v)} /></Field>
          <Field label="Description"><TextField value={form.projectDescription} onChangeText={(v) => setField("projectDescription", v)} multiline numberOfLines={3} /></Field>

          <Text style={styles.sectionTitle}>Items</Text>
          {items.map((it, i) => (
            <Card key={i} style={styles.itemCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={styles.itemIndex}>Item {i + 1}</Text>
                <IconButton icon="trash" tone="danger" onPress={() => removeItem(i)} />
              </View>
              <Field label="Name"><TextField value={it.name} onChangeText={(v) => setItemField(i, "name", v)} /></Field>
              <Field label="Description"><TextField value={it.description} onChangeText={(v) => setItemField(i, "description", v)} /></Field>
              <View style={styles.row2}>
                <Field label="Qty" style={{ flex: 1 }}><TextField value={it.quantity} onChangeText={(v) => setItemField(i, "quantity", v)} keyboardType="numeric" /></Field>
                <Field label="Unit price (₹)" style={{ flex: 2 }}><TextField value={it.unitPrice} onChangeText={(v) => setItemField(i, "unitPrice", v)} keyboardType="numeric" /></Field>
              </View>
            </Card>
          ))}
          <Button title="Add item" variant="secondary" onPress={addItem} style={{ marginBottom: 14 }} />

          <Text style={styles.sectionTitle}>Discount & tax</Text>
          <View style={styles.row2}>
            <Field label="Discount" style={{ flex: 1 }}><TextField value={form.discount} onChangeText={(v) => setField("discount", v)} keyboardType="numeric" /></Field>
            <Field label="Discount type" style={{ flex: 1 }}>
              <View style={styles.pickerWrap}>
                <Picker selectedValue={form.discountType} onValueChange={(v) => setField("discountType", v)}>
                  {DISCOUNT_TYPES.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
                </Picker>
              </View>
            </Field>
          </View>
          <Field label="GST / tax rate (%)"><TextField value={form.taxRate} onChangeText={(v) => setField("taxRate", v)} keyboardType="numeric" /></Field>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}><Text style={styles.muted}>Subtotal</Text><Text style={styles.summaryValue}>{formatMoney(subtotal)}</Text></View>
            {discountAmount > 0 ? <View style={styles.summaryRow}><Text style={styles.muted}>Discount</Text><Text style={styles.summaryValue}>- {formatMoney(discountAmount)}</Text></View> : null}
            {taxAmount > 0 ? <View style={styles.summaryRow}><Text style={styles.muted}>Tax</Text><Text style={styles.summaryValue}>{formatMoney(taxAmount)}</Text></View> : null}
            <View style={styles.summaryRow}><Text style={styles.totalLabel}>Estimated total</Text><Text style={styles.totalValue}>{formatMoney(estimatedTotal)}</Text></View>
          </Card>

          <Text style={styles.sectionTitle}>Payment</Text>
          <Field label="Payment method">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={form.paymentMethod} onValueChange={(v) => setField("paymentMethod", v)}>
                {PAYMENT_METHODS.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
              </Picker>
            </View>
          </Field>
          <Field label="Due date" hint="YYYY-MM-DD"><TextField value={form.dueDate} onChangeText={(v) => setField("dueDate", v)} placeholder="2026-02-15" /></Field>
          <Field label="Notes"><TextField value={form.notes} onChangeText={(v) => setField("notes", v)} multiline numberOfLines={2} /></Field>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={saving ? "Saving..." : isEdit ? "Save changes" : "Create invoice"} onPress={save} loading={saving} style={{ marginTop: 10 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginTop: 10, marginBottom: 10 },
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
  row2: { flexDirection: "row", gap: 12 },
  itemCard: { padding: 14, marginBottom: 10 },
  itemIndex: { fontSize: 12, fontFamily: fonts.sansSemiBold, color: colors.inkMuted },
  summaryCard: { padding: 14, marginBottom: 14, backgroundColor: colors.base },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  summaryValue: { fontSize: 13, fontFamily: fonts.sansSemiBold, color: colors.ink },
  totalLabel: { fontSize: 14, fontFamily: fonts.sansBold, color: colors.ink, marginTop: 4 },
  totalValue: { fontSize: 16, fontFamily: fonts.displayExtraBold, color: colors.primary, marginTop: 4 },
  muted: { fontSize: 12, color: colors.inkMuted, fontFamily: fonts.sans },
  error: { color: colors.danger, fontSize: 13, marginTop: 4, fontFamily: fonts.sans },
});
