import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { adminGet } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Card, EmptyState, Loading, PageHeader, SearchInput } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";

// Requirements always belong to a LeadContact (server enforces this), so
// "New Requirement" starts here: search and pick the contact first, then
// move to the actual form — mirrors the web admin's ContactPicker modal.
export default function RequirementPickContactScreen({ navigation }) {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const term = search.trim();
    if (term.length < 2) {
      setRows([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await adminGet("/lead-contacts", { search: term, limit: 20 });
        if (!cancelled) setRows(res.data || []);
      } catch (e) {
        if (!cancelled) toast.error(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(t); };
  }, [search, toast]);

  return (
    <Screen>
      <PageHeader title="Pick a contact" subtitle="Search for the Lead Contact this requirement belongs to." />
      <SearchInput value={search} onChangeText={setSearch} placeholder="Search business, mobile, contact person" />
      {loading ? <Loading label="Searching..." /> : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item._id}
          ListEmptyComponent={
            <EmptyState title={search.trim().length < 2 ? "Type at least 2 characters to search" : "No contacts found"} />
          }
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 10 }}>
              <Pressable onPress={() => navigation.replace("RequirementForm", { contact: item, requirement: null })}>
                <Text style={styles.name}>{item.businessName}</Text>
                <Text style={styles.muted}>{item.mobileNumber}{item.contactPerson ? ` · ${item.contactPerson}` : ""}</Text>
              </Pressable>
            </Card>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 15, fontFamily: fonts.sansBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, marginTop: 2, fontFamily: fonts.sans },
});
