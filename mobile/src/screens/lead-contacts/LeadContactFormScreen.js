import { useLayoutEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminPost, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Field, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { handleSendResult } from "../../utils/whatsapp";

const CONTACT_CHANNELS = [
  { value: "", label: "Not set" },
  { value: "call", label: "Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
  { value: "other", label: "Other" },
];

const FOLLOW_UP_OPTIONS = [
  { value: "none", label: "None" },
  { value: "follow-up", label: "Follow-up" },
  { value: "converted", label: "Converted" },
  { value: "closed", label: "Closed" },
];

export default function LeadContactFormScreen({ route, navigation }) {
  const existing = route.params?.contact || null;
  const isEdit = !!existing;
  const { toast } = useToast();

  const [form, setForm] = useState({
    businessName: existing?.businessName || "",
    mobileNumber: existing?.mobileNumber || "",
    summary: existing?.summary || "",
    contactPerson: existing?.contactPerson || "",
    email: existing?.email || "",
    location: existing?.location || "",
    demoLink: existing?.demoLink || "",
    websiteLink: existing?.websiteLink || "",
    contactChannel: existing?.contactChannel || "",
    notes: existing?.notes || "",
    tags: Array.isArray(existing?.tags) ? existing.tags.join(", ") : "",
    followUpStatus: existing?.followUpStatus || "none",
  });
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Contact" : "New Lead Contact" });
  }, [navigation, isEdit]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const buildPayload = () => ({
    ...form,
    tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
  });

  const validate = () => {
    if (!form.businessName.trim()) return "Business name is required.";
    if (!form.mobileNumber.trim()) return "Mobile number is required.";
    if (!form.summary.trim()) return "A short summary is required.";
    return "";
  };

  const save = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = buildPayload();
      if (isEdit) await adminPut(`/lead-contacts/${existing._id}`, payload);
      else await adminPost("/lead-contacts", payload);
      toast.ok(isEdit ? "Contact updated" : "Contact created");
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const saveAndSend = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await adminPost("/lead-contacts/send-whatsapp", buildPayload());
      await handleSendResult(res, toast, { successMsg: "Contact saved and WhatsApp sent" });
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Text style={styles.sectionTitle}>Business details</Text>
          <Field label="Business name" required>
            <TextField value={form.businessName} onChangeText={(v) => setField("businessName", v)} />
          </Field>
          <Field label="Mobile number" required>
            <TextField value={form.mobileNumber} onChangeText={(v) => setField("mobileNumber", v)} keyboardType="phone-pad" />
          </Field>
          <Field label="Summary" required hint="A one-line description of the business and opportunity.">
            <TextField value={form.summary} onChangeText={(v) => setField("summary", v)} multiline numberOfLines={3} />
          </Field>
          <Field label="Contact person"><TextField value={form.contactPerson} onChangeText={(v) => setField("contactPerson", v)} /></Field>
          <Field label="Email"><TextField value={form.email} onChangeText={(v) => setField("email", v)} keyboardType="email-address" autoCapitalize="none" /></Field>
          <Field label="Location"><TextField value={form.location} onChangeText={(v) => setField("location", v)} /></Field>
          <Field label="Demo link"><TextField value={form.demoLink} onChangeText={(v) => setField("demoLink", v)} autoCapitalize="none" /></Field>
          <Field label="Website link"><TextField value={form.websiteLink} onChangeText={(v) => setField("websiteLink", v)} autoCapitalize="none" /></Field>

          <Text style={styles.sectionTitle}>Follow-up</Text>
          <Field label="Contact channel">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={form.contactChannel} onValueChange={(v) => setField("contactChannel", v)}>
                {CONTACT_CHANNELS.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
              </Picker>
            </View>
          </Field>
          <Field label="Follow-up status">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={form.followUpStatus} onValueChange={(v) => setField("followUpStatus", v)}>
                {FOLLOW_UP_OPTIONS.map((o) => <Picker.Item key={o.value} label={o.label} value={o.value} />)}
              </Picker>
            </View>
          </Field>
          <Field label="Tags (comma separated)"><TextField value={form.tags} onChangeText={(v) => setField("tags", v)} /></Field>
          <Field label="Notes"><TextField value={form.notes} onChangeText={(v) => setField("notes", v)} multiline numberOfLines={4} /></Field>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={saving ? "Saving..." : isEdit ? "Save changes" : "Save as draft"} onPress={save} loading={saving} disabled={sending} style={{ marginTop: 10 }} />
          {!isEdit ? (
            <Button title={sending ? "Sending..." : "Save & send WhatsApp"} onPress={saveAndSend} loading={sending} disabled={saving} variant="secondary" style={{ marginTop: 10 }} />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginTop: 6, marginBottom: 10 },
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
  error: { color: colors.danger, fontSize: 13, marginTop: 4, fontFamily: fonts.sans },
});
