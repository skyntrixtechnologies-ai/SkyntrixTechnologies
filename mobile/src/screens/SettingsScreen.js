import { useCallback, useEffect, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch as RNSwitch, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { adminGet, adminPut } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Button, Field, Loading, PageHeader, TextField } from "../components/Ui";
import Screen from "../components/Screen";
import { colors, fonts } from "../theme/colors";
import { can } from "../utils/permissions";

const EMPTY = {
  company: { name: "", shortName: "", tagline: "", email: "", careersEmail: "", phone: "", whatsapp: "", address: "", hours: "" },
  social: { linkedin: "", twitter: "", instagram: "", facebook: "", github: "", dribbble: "", youtube: "" },
  seo: { metaTitle: "", metaDescription: "" },
  footer: { copyright: "", description: "" },
  analytics: { googleAnalytics: "", googleTagManager: "" },
};

const pickFields = (source, keys) => Object.fromEntries(keys.map((k) => [k, source?.[k] ?? ""]));

const IMAGE_SLOTS = [
  { field: "logoMain", label: "Main logo", previewPath: ["logo", "main"] },
  { field: "logoFooter", label: "Footer logo", previewPath: ["logo", "footer"] },
  { field: "favicon", label: "Favicon", previewPath: ["logo", "favicon"] },
  { field: "ogImage", label: "Social share image (OG)", previewPath: ["seo", "ogImage"] },
];

export default function SettingsScreen() {
  const { admin } = useAuth();
  const { toast } = useToast();
  const canEdit = (admin?.role === "super-admin" || admin?.role === "admin") && can(admin, "update");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [published, setPublished] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [existing, setExisting] = useState(null);
  const [images, setImages] = useState({});

  const load = useCallback(async () => {
    try {
      const res = await adminGet("/settings/admin");
      const s = res.data;
      setExisting(s);
      setPublished(!!s.publishToWebsite);
      setForm({
        company: pickFields(s.company, Object.keys(EMPTY.company)),
        social: pickFields(s.social, Object.keys(EMPTY.social)),
        seo: pickFields(s.seo, Object.keys(EMPTY.seo)),
        footer: pickFields(s.footer, Object.keys(EMPTY.footer)),
        analytics: pickFields(s.analytics, Object.keys(EMPTY.analytics)),
      });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const setGroupField = (group, key, value) =>
    setForm((f) => ({ ...f, [group]: { ...f[group], [key]: value } }));

  const pickImage = async (field) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast.error("Photo library permission is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets?.[0]) {
      setImages((prev) => ({ ...prev, [field]: result.assets[0] }));
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("company", JSON.stringify(form.company));
      fd.append("social", JSON.stringify(form.social));
      fd.append("seo", JSON.stringify(form.seo));
      fd.append("footer", JSON.stringify(form.footer));
      fd.append("analytics", JSON.stringify(form.analytics));
      fd.append("publishToWebsite", published ? "true" : "false");
      for (const field of Object.keys(images)) {
        const asset = images[field];
        if (!asset) continue;
        const name = asset.fileName || asset.uri.split("/").pop() || "upload.jpg";
        const match = /\.(\w+)$/.exec(name);
        const type = match ? `image/${match[1] === "jpg" ? "jpeg" : match[1]}` : "image/jpeg";
        fd.append(field, { uri: asset.uri, name, type });
      }
      await adminPut("/settings/admin", fd);
      toast.ok("Settings updated");
      setImages({});
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Screen><Loading /></Screen>;

  if (!canEdit) {
    return (
      <Screen>
        <PageHeader title="Settings" subtitle="Site-wide company, social and SEO settings." />
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>You don't have permission to view or change these settings. Ask a super-admin to update your account's permissions.</Text>
        </View>
      </Screen>
    );
  }

  const getPreview = (previewPath) => {
    let v = existing;
    for (const key of previewPath) v = v?.[key];
    return v;
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={100}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
          <PageHeader title="Settings" subtitle="Site-wide company, social and SEO settings." />

          <View style={styles.publishRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Show contact details on the public website</Text>
              <Text style={styles.hint}>Only Company and Social fields below are gated by this switch — everything else (logos, SEO, footer, analytics) isn't shown on the public site regardless.</Text>
            </View>
            <RNSwitch value={published} onValueChange={setPublished} trackColor={{ true: colors.primary }} />
          </View>

          <Text style={styles.sectionTitle}>Company</Text>
          <Field label="Name"><TextField value={form.company.name} onChangeText={(v) => setGroupField("company", "name", v)} /></Field>
          <Field label="Short name"><TextField value={form.company.shortName} onChangeText={(v) => setGroupField("company", "shortName", v)} /></Field>
          <Field label="Tagline"><TextField value={form.company.tagline} onChangeText={(v) => setGroupField("company", "tagline", v)} /></Field>
          <Field label="Email"><TextField value={form.company.email} onChangeText={(v) => setGroupField("company", "email", v)} keyboardType="email-address" /></Field>
          <Field label="Careers email"><TextField value={form.company.careersEmail} onChangeText={(v) => setGroupField("company", "careersEmail", v)} keyboardType="email-address" /></Field>
          <Field label="Phone"><TextField value={form.company.phone} onChangeText={(v) => setGroupField("company", "phone", v)} keyboardType="phone-pad" /></Field>
          <Field label="WhatsApp"><TextField value={form.company.whatsapp} onChangeText={(v) => setGroupField("company", "whatsapp", v)} keyboardType="phone-pad" /></Field>
          <Field label="Address"><TextField value={form.company.address} onChangeText={(v) => setGroupField("company", "address", v)} multiline numberOfLines={2} /></Field>
          <Field label="Business hours"><TextField value={form.company.hours} onChangeText={(v) => setGroupField("company", "hours", v)} /></Field>

          <Text style={styles.sectionTitle}>Social</Text>
          {Object.keys(EMPTY.social).map((key) => (
            <Field key={key} label={key[0].toUpperCase() + key.slice(1)}>
              <TextField value={form.social[key]} onChangeText={(v) => setGroupField("social", key, v)} autoCapitalize="none" />
            </Field>
          ))}

          <Text style={styles.sectionTitle}>SEO</Text>
          <Field label="Meta title"><TextField value={form.seo.metaTitle} onChangeText={(v) => setGroupField("seo", "metaTitle", v)} /></Field>
          <Field label="Meta description"><TextField value={form.seo.metaDescription} onChangeText={(v) => setGroupField("seo", "metaDescription", v)} multiline numberOfLines={3} /></Field>

          <Text style={styles.sectionTitle}>Footer</Text>
          <Field label="Copyright"><TextField value={form.footer.copyright} onChangeText={(v) => setGroupField("footer", "copyright", v)} /></Field>
          <Field label="Description"><TextField value={form.footer.description} onChangeText={(v) => setGroupField("footer", "description", v)} multiline numberOfLines={2} /></Field>

          <Text style={styles.sectionTitle}>Analytics</Text>
          <Field label="Google Analytics ID"><TextField value={form.analytics.googleAnalytics} onChangeText={(v) => setGroupField("analytics", "googleAnalytics", v)} autoCapitalize="none" /></Field>
          <Field label="Google Tag Manager ID"><TextField value={form.analytics.googleTagManager} onChangeText={(v) => setGroupField("analytics", "googleTagManager", v)} autoCapitalize="none" /></Field>

          <Text style={styles.sectionTitle}>Images</Text>
          {IMAGE_SLOTS.map(({ field, label, previewPath }) => {
            const picked = images[field];
            const previewUri = picked?.uri || getPreview(previewPath);
            return (
              <Field key={field} label={label}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  {previewUri ? <Image source={{ uri: previewUri }} style={styles.preview} /> : <View style={[styles.preview, styles.previewEmpty]} />}
                  <Button title="Choose image" variant="secondary" onPress={() => pickImage(field)} style={{ flex: 1 }} />
                </View>
              </Field>
            );
          })}

          <Button title={saving ? "Saving..." : "Save settings"} onPress={save} loading={saving} style={{ marginTop: 12 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  publishRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, marginBottom: 20 },
  switchLabel: { fontSize: 14, fontFamily: fonts.sansSemiBold, color: colors.ink },
  hint: { fontSize: 11, color: colors.inkFaint, marginTop: 4, fontFamily: fonts.sans },
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginTop: 18, marginBottom: 10 },
  preview: { width: 52, height: 52, borderRadius: 10 },
  previewEmpty: { backgroundColor: colors.base, borderWidth: 1, borderColor: colors.border, borderStyle: "dashed" },
  warnBox: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 16, marginTop: 8 },
  warnText: { color: colors.danger, fontSize: 13, fontFamily: fonts.sans, lineHeight: 19 },
});
