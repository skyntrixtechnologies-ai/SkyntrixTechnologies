import { useCallback, useEffect, useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { adminDelete, adminGet, adminPost, adminPut } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button, Card, Loading, StatusBadge } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import { can } from "../../utils/permissions";
import { handleSendResult } from "../../utils/whatsapp";

export default function LeadContactDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { admin } = useAuth();
  const { toast } = useToast();
  const canDelete = can(admin, "delete");

  const [contact, setContact] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const [detailRes, historyRes] = await Promise.all([
        adminGet(`/lead-contacts/${id}`),
        adminGet(`/lead-contacts/${id}/history`, { limit: 20 }),
      ]);
      setContact(detailRes.data);
      setHistory(historyRes.data || []);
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
    navigation.setOptions({ title: contact?.businessName || "Contact" });
  }, [navigation, contact?.businessName]);

  const resend = async () => {
    setSending(true);
    try {
      const res = await adminPost(`/lead-contacts/resend/${id}`);
      await handleSendResult(res, toast, { successMsg: "WhatsApp sent successfully" });
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert("Delete contact", `Remove ${contact.businessName}? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await adminDelete(`/lead-contacts/${id}`);
            toast.ok("Contact deleted");
            navigation.goBack();
          } catch (e) {
            toast.error(e.message);
          }
        },
      },
    ]);
  };

  const openLink = (url) => {
    if (!url) return;
    const full = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    Linking.openURL(full).catch(() => toast.error("Could not open that link."));
  };

  if (loading) return <Screen><Loading /></Screen>;
  if (!contact) return <Screen><Text style={{ fontFamily: fonts.sans }}>Contact not found.</Text></Screen>;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Card style={styles.card}>
          <Text style={styles.name}>{contact.businessName}</Text>
          {contact.contactPerson ? <Text style={styles.muted}>{contact.contactPerson}</Text> : null}
          <Text style={styles.muted}>{contact.mobileNumber}</Text>
          {contact.email ? <Text style={styles.muted}>{contact.email}</Text> : null}
          {contact.location ? <Text style={styles.muted}>{contact.location}</Text> : null}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            <StatusBadge value={contact.status} />
            <StatusBadge value={contact.followUpStatus} />
          </View>
          {contact.summary ? (
            <View style={styles.messageBox}>
              <Text style={styles.label}>Summary</Text>
              <Text style={styles.message}>{contact.summary}</Text>
            </View>
          ) : null}
          {(contact.demoLink || contact.websiteLink) ? (
            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              {contact.demoLink ? <Button title="Demo link" variant="secondary" onPress={() => openLink(contact.demoLink)} style={{ flex: 1 }} /> : null}
              {contact.websiteLink ? <Button title="Website" variant="secondary" onPress={() => openLink(contact.websiteLink)} style={{ flex: 1 }} /> : null}
            </View>
          ) : null}
        </Card>

        <View style={styles.actionsRow}>
          <Button title="Edit" variant="secondary" onPress={() => navigation.navigate("LeadContactForm", { contact })} style={{ flex: 1 }} />
          <Button title={sending ? "Sending..." : "Send WhatsApp"} onPress={resend} loading={sending} style={{ flex: 1 }} />
        </View>
        {canDelete ? <Button title="Delete contact" variant="ghost" onPress={confirmDelete} style={{ marginTop: 10 }} /> : null}

        {contact.notes ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.message}>{contact.notes}</Text>
          </Card>
        ) : null}

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Activity</Text>
          {history.length === 0 ? (
            <Text style={styles.muted}>No activity yet.</Text>
          ) : (
            history.map((h) => (
              <View key={h._id} style={styles.timelineRow}>
                <View style={styles.dot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.timeText}>{h.action} · {new Date(h.createdAt).toLocaleString()}</Text>
                  {h.description ? <Text style={styles.timelineNote}>{h.description}</Text> : null}
                  <Text style={styles.muted}>by {h.createdByName || "System"}</Text>
                </View>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  name: { fontSize: 18, fontFamily: fonts.displayExtraBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, marginTop: 2, fontFamily: fonts.sans },
  messageBox: { marginTop: 12, backgroundColor: colors.base, borderRadius: 10, padding: 10 },
  label: { fontSize: 11, color: colors.inkFaint, marginBottom: 4, fontFamily: fonts.sans },
  message: { fontSize: 13, color: colors.ink, lineHeight: 19, fontFamily: fonts.sans },
  actionsRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
  sectionTitle: { fontSize: 15, fontFamily: fonts.display, color: colors.ink, marginBottom: 10 },
  timelineRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6 },
  timeText: { fontSize: 11, color: colors.inkFaint, fontFamily: fonts.sans },
  timelineNote: { fontSize: 13, color: colors.ink, marginTop: 4, fontFamily: fonts.sans },
});
