import { useLayoutEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch as RNSwitch, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminPost, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Field, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";

const PROJECT_TYPES = [
  "", "Website Development", "E-commerce Website", "Mobile App", "Web Application",
  "CRM", "Admin Panel", "UI/UX Design", "Digital Marketing", "SEO", "Other",
];

const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "collected", label: "Collected" },
  { value: "under_review", label: "Under Review" },
  { value: "ready_for_quotation", label: "Ready for Quotation" },
];

const FEATURE_TOGGLES = [
  ["adminPanelRequired", "Admin panel"],
  ["paymentGatewayRequired", "Payment gateway"],
  ["authenticationRequired", "User authentication"],
  ["whatsappIntegration", "WhatsApp integration"],
  ["emailIntegration", "Email integration"],
  ["hostingRequired", "Hosting needed"],
  ["domainRequired", "Domain needed"],
  ["maintenanceRequired", "Ongoing maintenance"],
];

const toNum = (v) => (v === "" || v === undefined || v === null ? "" : String(v));

export default function RequirementFormScreen({ route, navigation }) {
  const existing = route.params?.requirement || null;
  const contact = route.params?.contact || null;
  const isEdit = !!existing;
  const { toast } = useToast();

  const [form, setForm] = useState(() => ({
    businessName: existing?.businessName || contact?.businessName || "",
    clientName: existing?.clientName || contact?.contactPerson || "",
    mobileNumber: existing?.mobileNumber || contact?.mobileNumber || "",
    email: existing?.email || contact?.email || "",
    location: existing?.location || contact?.location || "",
    existingWebsite: existing?.existingWebsite || "",

    projectType: existing?.projectType || "",
    projectName: existing?.projectName || "",
    businessDescription: existing?.businessDescription || "",
    projectDescription: existing?.projectDescription || "",
    mainObjective: existing?.mainObjective || "",
    targetAudience: existing?.targetAudience || "",
    requiredFeatures: existing?.requiredFeatures || "",
    numberOfPages: toNum(existing?.numberOfPages),
    numberOfProducts: toNum(existing?.numberOfProducts),
    thirdPartyIntegrations: existing?.thirdPartyIntegrations || "",
    adminPanelRequired: !!existing?.adminPanelRequired,
    paymentGatewayRequired: !!existing?.paymentGatewayRequired,
    authenticationRequired: !!existing?.authenticationRequired,
    whatsappIntegration: !!existing?.whatsappIntegration,
    emailIntegration: !!existing?.emailIntegration,
    hostingRequired: !!existing?.hostingRequired,
    domainRequired: !!existing?.domainRequired,
    maintenanceRequired: !!existing?.maintenanceRequired,

    preferredTechnology: existing?.preferredTechnology || "",
    frontend: existing?.frontend || "",
    backend: existing?.backend || "",
    database: existing?.database || "",
    apiRequirements: existing?.apiRequirements || "",
    hostingDeploymentRequirements: existing?.hostingDeploymentRequirements || "",
    otherTechnicalRequirements: existing?.otherTechnicalRequirements || "",

    clientBudget: toNum(existing?.clientBudget),
    expectedStartDate: existing?.expectedStartDate ? existing.expectedStartDate.slice(0, 10) : "",
    expectedDeliveryDate: existing?.expectedDeliveryDate ? existing.expectedDeliveryDate.slice(0, 10) : "",
    priority: existing?.priority || "medium",
    estimatedDevelopmentCost: toNum(existing?.estimatedDevelopmentCost),
    estimatedMaintenanceCost: toNum(existing?.estimatedMaintenanceCost),

    clientExpectations: existing?.clientExpectations || "",
    referenceWebsites: existing?.referenceWebsites || "",
    competitorWebsites: existing?.competitorWebsites || "",
    designPreferences: existing?.designPreferences || "",
    specialInstructions: existing?.specialInstructions || "",
    internalNotes: existing?.internalNotes || "",

    status: existing?.status || "draft",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Requirement" : "New Requirement" });
  }, [navigation, isEdit]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const save = async (nextStatus) => {
    setSaving(true);
    setError("");
    try {
      const numericFields = ["numberOfPages", "numberOfProducts", "clientBudget", "estimatedDevelopmentCost", "estimatedMaintenanceCost"];
      const payload = { ...form, status: nextStatus || form.status };
      for (const key of numericFields) payload[key] = Number(payload[key]) || 0;
      if (!isEdit) payload.contactId = contact?._id;

      if (isEdit) await adminPut(`/requirements/${existing._id}`, payload);
      else await adminPost("/requirements", payload);
      toast.ok(isEdit ? "Requirement updated" : "Requirement saved");
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const Select = ({ value, onValueChange, items }) => (
    <View style={styles.pickerWrap}>
      <Picker selectedValue={value} onValueChange={onValueChange}>
        {items.map((o) => (typeof o === "string" ? <Picker.Item key={o} label={o || "Select..."} value={o} /> : <Picker.Item key={o.value} label={o.label} value={o.value} />))}
      </Picker>
    </View>
  );

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Text style={styles.sectionTitle}>Client details</Text>
          <Field label="Business name"><TextField value={form.businessName} onChangeText={(v) => setField("businessName", v)} /></Field>
          <Field label="Client name"><TextField value={form.clientName} onChangeText={(v) => setField("clientName", v)} /></Field>
          <Field label="Mobile number"><TextField value={form.mobileNumber} onChangeText={(v) => setField("mobileNumber", v)} keyboardType="phone-pad" /></Field>
          <Field label="Email"><TextField value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" autoCapitalize="none" /></Field>
          <Field label="Location"><TextField value={form.location} onChangeText={(v) => setField("location", v)} /></Field>
          <Field label="Existing website"><TextField value={form.existingWebsite} onChangeText={(v) => setField("existingWebsite", v)} autoCapitalize="none" /></Field>

          <Text style={styles.sectionTitle}>Project details</Text>
          <Field label="Project type"><Select value={form.projectType} onValueChange={(v) => setField("projectType", v)} items={PROJECT_TYPES} /></Field>
          <Field label="Project name"><TextField value={form.projectName} onChangeText={(v) => setField("projectName", v)} /></Field>
          <Field label="Business description"><TextField value={form.businessDescription} onChangeText={(v) => setField("businessDescription", v)} multiline numberOfLines={3} /></Field>
          <Field label="Project description"><TextField value={form.projectDescription} onChangeText={(v) => setField("projectDescription", v)} multiline numberOfLines={3} /></Field>
          <Field label="Main objective"><TextField value={form.mainObjective} onChangeText={(v) => setField("mainObjective", v)} multiline numberOfLines={2} /></Field>
          <Field label="Target audience"><TextField value={form.targetAudience} onChangeText={(v) => setField("targetAudience", v)} /></Field>
          <Field label="Required features (free text)"><TextField value={form.requiredFeatures} onChangeText={(v) => setField("requiredFeatures", v)} multiline numberOfLines={3} /></Field>
          <View style={styles.row2}>
            <Field label="Number of pages" style={{ flex: 1 }}><TextField value={form.numberOfPages} onChangeText={(v) => setField("numberOfPages", v)} keyboardType="numeric" /></Field>
            <Field label="Number of products" style={{ flex: 1 }}><TextField value={form.numberOfProducts} onChangeText={(v) => setField("numberOfProducts", v)} keyboardType="numeric" /></Field>
          </View>
          <Field label="Third-party integrations"><TextField value={form.thirdPartyIntegrations} onChangeText={(v) => setField("thirdPartyIntegrations", v)} /></Field>

          <Text style={styles.sectionTitle}>Features</Text>
          {FEATURE_TOGGLES.map(([key, label]) => (
            <View key={key} style={styles.switchRow}>
              <Text style={styles.switchLabel}>{label}</Text>
              <RNSwitch value={!!form[key]} onValueChange={(v) => setField(key, v)} trackColor={{ true: colors.primary }} />
            </View>
          ))}

          <Text style={styles.sectionTitle}>Technical requirements</Text>
          <Field label="Preferred technology"><TextField value={form.preferredTechnology} onChangeText={(v) => setField("preferredTechnology", v)} /></Field>
          <Field label="Frontend"><TextField value={form.frontend} onChangeText={(v) => setField("frontend", v)} /></Field>
          <Field label="Backend"><TextField value={form.backend} onChangeText={(v) => setField("backend", v)} /></Field>
          <Field label="Database"><TextField value={form.database} onChangeText={(v) => setField("database", v)} /></Field>
          <Field label="API requirements"><TextField value={form.apiRequirements} onChangeText={(v) => setField("apiRequirements", v)} multiline numberOfLines={2} /></Field>
          <Field label="Hosting / deployment requirements"><TextField value={form.hostingDeploymentRequirements} onChangeText={(v) => setField("hostingDeploymentRequirements", v)} multiline numberOfLines={2} /></Field>
          <Field label="Other technical requirements"><TextField value={form.otherTechnicalRequirements} onChangeText={(v) => setField("otherTechnicalRequirements", v)} multiline numberOfLines={2} /></Field>

          <Text style={styles.sectionTitle}>Budget & timeline</Text>
          <Field label="Client budget (₹)"><TextField value={form.clientBudget} onChangeText={(v) => setField("clientBudget", v)} keyboardType="numeric" /></Field>
          <View style={styles.row2}>
            <Field label="Expected start date" hint="YYYY-MM-DD" style={{ flex: 1 }}><TextField value={form.expectedStartDate} onChangeText={(v) => setField("expectedStartDate", v)} placeholder="2026-01-15" /></Field>
            <Field label="Expected delivery date" hint="YYYY-MM-DD" style={{ flex: 1 }}><TextField value={form.expectedDeliveryDate} onChangeText={(v) => setField("expectedDeliveryDate", v)} placeholder="2026-03-01" /></Field>
          </View>
          <Field label="Priority"><Select value={form.priority} onValueChange={(v) => setField("priority", v)} items={PRIORITIES} /></Field>
          <View style={styles.row2}>
            <Field label="Est. dev. cost (₹)" style={{ flex: 1 }}><TextField value={form.estimatedDevelopmentCost} onChangeText={(v) => setField("estimatedDevelopmentCost", v)} keyboardType="numeric" /></Field>
            <Field label="Est. maintenance cost (₹)" style={{ flex: 1 }}><TextField value={form.estimatedMaintenanceCost} onChangeText={(v) => setField("estimatedMaintenanceCost", v)} keyboardType="numeric" /></Field>
          </View>

          <Text style={styles.sectionTitle}>Additional information</Text>
          <Field label="Client expectations"><TextField value={form.clientExpectations} onChangeText={(v) => setField("clientExpectations", v)} multiline numberOfLines={2} /></Field>
          <Field label="Reference websites"><TextField value={form.referenceWebsites} onChangeText={(v) => setField("referenceWebsites", v)} multiline numberOfLines={2} /></Field>
          <Field label="Competitor websites"><TextField value={form.competitorWebsites} onChangeText={(v) => setField("competitorWebsites", v)} multiline numberOfLines={2} /></Field>
          <Field label="Design preferences"><TextField value={form.designPreferences} onChangeText={(v) => setField("designPreferences", v)} multiline numberOfLines={2} /></Field>
          <Field label="Special instructions"><TextField value={form.specialInstructions} onChangeText={(v) => setField("specialInstructions", v)} multiline numberOfLines={2} /></Field>
          <Field label="Internal notes" hint="Not shared with the client."><TextField value={form.internalNotes} onChangeText={(v) => setField("internalNotes", v)} multiline numberOfLines={3} /></Field>

          <Text style={styles.sectionTitle}>Status</Text>
          <Field label="Requirement status"><Select value={form.status} onValueChange={(v) => setField("status", v)} items={STATUS_OPTIONS} /></Field>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={saving ? "Saving..." : "Save requirement"} onPress={() => save()} loading={saving} style={{ marginTop: 10 }} />
          {form.status !== "ready_for_quotation" ? (
            <Button
              title={saving ? "Saving..." : "Save & move to quotation"}
              variant="secondary"
              onPress={() => save("ready_for_quotation")}
              loading={saving}
              style={{ marginTop: 10 }}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginTop: 10, marginBottom: 10 },
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
  row2: { flexDirection: "row", gap: 12 },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12, paddingVertical: 2 },
  switchLabel: { fontSize: 14, fontFamily: fonts.sansSemiBold, color: colors.ink },
  error: { color: colors.danger, fontSize: 13, marginTop: 4, fontFamily: fonts.sans },
});
