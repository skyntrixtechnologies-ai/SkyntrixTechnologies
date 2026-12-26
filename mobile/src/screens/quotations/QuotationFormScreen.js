import { useLayoutEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch as RNSwitch, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminPost, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Field, IconButton, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { formatMoney } from "../../utils/pipeline";

const CATEGORIES = [
  { value: "website", label: "Website" },
  { value: "mobile_app", label: "Mobile App" },
  { value: "billing_software", label: "Billing Software" },
  { value: "crm_erp", label: "CRM / ERP" },
  { value: "digital_marketing", label: "Digital Marketing" },
  { value: "seo", label: "SEO" },
  { value: "ui_ux", label: "UI/UX" },
  { value: "other", label: "Other" },
];

export default function QuotationFormScreen({ route, navigation }) {
  const existing = route.params?.quotation || null;
  const contact = route.params?.contact || null;
  const isEdit = !!existing;
  const { toast } = useToast();

  const [form, setForm] = useState({
    clientName: existing?.clientName || contact?.contactPerson || contact?.businessName || "",
    businessName: existing?.businessName || contact?.businessName || "",
    mobile: existing?.mobile || contact?.mobileNumber || "",
    email: existing?.email || contact?.email || "",
    projectName: existing?.projectName || "",
    projectDescription: existing?.projectDescription || "",
    projectCategory: existing?.projectCategory || "website",
    projectTimeline: existing?.projectTimeline || "",
    paymentTerms: existing?.paymentTerms || "",
    gstApplicable: !!existing?.gstApplicable,
    gstNumber: existing?.gstNumber || "",
    validityDays: String(existing?.validityDays ?? 15),
    additionalNotes: existing?.additionalNotes || "",
    totalAmount: existing?.totalAmount != null ? String(existing.totalAmount) : "",
  });
  const [services, setServices] = useState(
    existing?.services?.length ? existing.services.map((s) => ({ name: s.name, description: s.description || "", amount: String(s.amount || 0) })) : []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Quotation" : "New Quotation" });
  }, [navigation, isEdit]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const servicesTotal = useMemo(() => services.reduce((sum, s) => sum + (Number(s.amount) || 0), 0), [services]);

  const addService = () => setServices((s) => [...s, { name: "", description: "", amount: "" }]);
  const removeService = (i) => setServices((s) => s.filter((_, idx) => idx !== i));
  const setServiceField = (i, key, value) => setServices((s) => s.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  const save = async () => {
    if (!form.clientName.trim() || !form.mobile.trim() || !form.projectName.trim()) {
      setError("Client name, mobile, and project name are required.");
      return;
    }
    const cleanedServices = services.filter((s) => s.name.trim()).map((s) => ({ name: s.name.trim(), description: s.description.trim(), amount: Number(s.amount) || 0 }));
    const totalAmount = cleanedServices.length ? servicesTotal : Number(form.totalAmount) || 0;
    if (!totalAmount) {
      setError("Enter a total amount, or add at least one priced service.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        validityDays: Number(form.validityDays) || 15,
        services: cleanedServices,
        totalAmount,
        contactId: contact?._id || existing?.contactId,
      };
      if (isEdit) await adminPut(`/quotations/${existing._id}`, payload);
      else await adminPost("/quotations", payload);
      toast.ok(isEdit ? "Quotation updated" : "Quotation saved as draft");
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
          <Text style={styles.sectionTitle}>Client</Text>
          <Field label="Client name" required><TextField value={form.clientName} onChangeText={(v) => setField("clientName", v)} /></Field>
          <Field label="Business name"><TextField value={form.businessName} onChangeText={(v) => setField("businessName", v)} /></Field>
          <Field label="Mobile" required><TextField value={form.mobile} onChangeText={(v) => setField("mobile", v)} keyboardType="phone-pad" /></Field>
          <Field label="Email"><TextField value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" autoCapitalize="none" /></Field>

          <Text style={styles.sectionTitle}>Project</Text>
          <Field label="Project name" required><TextField value={form.projectName} onChangeText={(v) => setField("projectName", v)} /></Field>
          <Field label="Category">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={form.projectCategory} onValueChange={(v) => setField("projectCategory", v)}>
                {CATEGORIES.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
              </Picker>
            </View>
          </Field>
          <Field label="Description"><TextField value={form.projectDescription} onChangeText={(v) => setField("projectDescription", v)} multiline numberOfLines={3} /></Field>
          <Field label="Timeline" placeholder="e.g. 4 weeks"><TextField value={form.projectTimeline} onChangeText={(v) => setField("projectTimeline", v)} /></Field>

          <Text style={styles.sectionTitle}>Services / line items</Text>
          {services.map((s, i) => (
            <Card key={i} style={styles.serviceCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={styles.serviceIndex}>Item {i + 1}</Text>
                <IconButton icon="trash" tone="danger" onPress={() => removeService(i)} />
              </View>
              <Field label="Name"><TextField value={s.name} onChangeText={(v) => setServiceField(i, "name", v)} /></Field>
              <Field label="Description"><TextField value={s.description} onChangeText={(v) => setServiceField(i, "description", v)} /></Field>
              <Field label="Amount (₹)"><TextField value={s.amount} onChangeText={(v) => setServiceField(i, "amount", v)} keyboardType="numeric" /></Field>
            </Card>
          ))}
          <Button title="Add line item" variant="secondary" onPress={addService} style={{ marginBottom: 10 }} />
          {services.length ? (
            <Text style={styles.totalText}>Services total: {formatMoney(servicesTotal)}</Text>
          ) : (
            <Field label="Total amount (₹)" hint="Only needed when no line items are added above." required>
              <TextField value={form.totalAmount} onChangeText={(v) => setField("totalAmount", v)} keyboardType="numeric" />
            </Field>
          )}

          <Text style={styles.sectionTitle}>Terms</Text>
          <Field label="Payment terms"><TextField value={form.paymentTerms} onChangeText={(v) => setField("paymentTerms", v)} multiline numberOfLines={2} /></Field>
          <Field label="Valid for (days)"><TextField value={form.validityDays} onChangeText={(v) => setField("validityDays", v)} keyboardType="numeric" /></Field>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>GST applicable (18%)</Text>
            <RNSwitch value={form.gstApplicable} onValueChange={(v) => setField("gstApplicable", v)} trackColor={{ true: colors.primary }} />
          </View>
          {form.gstApplicable ? <Field label="GSTIN"><TextField value={form.gstNumber} onChangeText={(v) => setField("gstNumber", v)} autoCapitalize="none" /></Field> : null}
          <Field label="Additional notes"><TextField value={form.additionalNotes} onChangeText={(v) => setField("additionalNotes", v)} multiline numberOfLines={2} /></Field>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={saving ? "Saving..." : isEdit ? "Save changes" : "Save as draft"} onPress={save} loading={saving} style={{ marginTop: 10 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginTop: 10, marginBottom: 10 },
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingVertical: 4 },
  switchLabel: { fontSize: 14, fontFamily: fonts.sansSemiBold, color: colors.ink },
  serviceCard: { padding: 14, marginBottom: 10 },
  serviceIndex: { fontSize: 12, fontFamily: fonts.sansSemiBold, color: colors.inkMuted },
  totalText: { fontSize: 13, color: colors.primary, fontFamily: fonts.sansSemiBold, marginBottom: 14 },
  error: { color: colors.danger, fontSize: 13, marginTop: 4, fontFamily: fonts.sans },
});
