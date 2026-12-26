import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Switch as RNSwitch, Text, View } from "react-native";
import { adminDelete, adminGet, adminPut } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Card, EmptyState, IconButton, Loading, PageHeader, SearchInput } from "../../components/Ui";
import Screen from "../../components/Screen";
import Icon from "../../components/Icon";
import { colors, fonts } from "../../theme/colors";
import { isSuperAdmin } from "../../utils/permissions";

const ROLE_LABEL = { "super-admin": "Super Admin", admin: "Admin", editor: "Editor", "content-manager": "Content Manager" };

export default function AdminsListScreen({ navigation }) {
  const { admin: me } = useAuth();
  const { toast } = useToast();
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const res = await adminGet("/auth/admins");
        setAll(res.data || []);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => fetchData(true));
    return unsub;
  }, [navigation, fetchData]);

  const canManage = isSuperAdmin(me);
  const myId = me?._id || me?.id;

  const rows = all.filter((a) => !search.trim() || `${a.name} ${a.email}`.toLowerCase().includes(search.trim().toLowerCase()));

  const toggleActive = async (row) => {
    try {
      await adminPut(`/auth/admins/${row._id}`, { isActive: !row.isActive });
      toast.ok(row.isActive ? "Admin deactivated" : "Admin activated");
      fetchData(true);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const confirmDelete = (row) => {
    Alert.alert("Delete admin", `Remove ${row.name}'s account? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await adminDelete(`/auth/admins/${row._id}`);
            toast.ok("Admin deleted");
            fetchData(true);
          } catch (e) {
            toast.error(e.message);
          }
        },
      },
    ]);
  };

  if (loading) return <Screen topInset><Loading /></Screen>;

  return (
    <Screen topInset padded={false}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
        <PageHeader title="Admins" subtitle={canManage ? "Manage admin accounts and roles." : "View-only — only a super-admin can make changes."} />
        <SearchInput value={search} onChangeText={setSearch} placeholder="Search by name or email" />
      </View>

      {!canManage ? (
        <View style={{ paddingHorizontal: 16 }}>
          <View style={styles.warnBox}>
            <Text style={styles.warnText}>You don't have permission to manage admin accounts. The list below is read-only.</Text>
          </View>
        </View>
      ) : null}

      <FlatList
        data={rows}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16, paddingTop: canManage ? 0 : 12, gap: 10, paddingBottom: canManage ? 96 : 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(true); }} tintColor={colors.primary} />}
        ListEmptyComponent={<EmptyState title="No admins found" />}
        renderItem={({ item }) => {
          const isMe = item._id === myId;
          const canEditThis = canManage && !isMe;
          const Row = (
            <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}{isMe ? " (you)" : ""}</Text>
                <Text style={styles.muted}>{item.email}</Text>
                <View style={{ flexDirection: "row", gap: 6, marginTop: 6, alignItems: "center" }}>
                  <View style={styles.roleChip}><Text style={styles.roleChipText}>{ROLE_LABEL[item.role] || item.role}</Text></View>
                  <View style={[styles.statusDot, { backgroundColor: item.isActive ? colors.success : colors.danger }]} />
                  <Text style={styles.muted}>{item.isActive ? "Active" : "Inactive"}</Text>
                </View>
              </View>
              {canEditThis ? (
                <View style={{ alignItems: "center", gap: 10 }}>
                  <RNSwitch value={item.isActive} onValueChange={() => toggleActive(item)} trackColor={{ true: colors.primary }} />
                  {item.role !== "super-admin" ? <IconButton icon="trash" tone="danger" onPress={() => confirmDelete(item)} /> : null}
                </View>
              ) : null}
            </View>
          );
          return (
            <Card>
              {canEditThis ? (
                <Pressable onPress={() => navigation.navigate("AdminForm", { admin: item })}>{Row}</Pressable>
              ) : (
                Row
              )}
            </Card>
          );
        }}
      />

      {canManage ? (
        <Pressable style={styles.fab} onPress={() => navigation.navigate("AdminForm", { admin: null })}>
          <Icon name="plus" size={18} color={colors.white} />
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 15, fontFamily: fonts.sansBold, color: colors.ink },
  muted: { fontSize: 12, color: colors.inkMuted, fontFamily: fonts.sans },
  roleChip: { backgroundColor: colors.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  roleChipText: { fontSize: 11, color: colors.primary, fontFamily: fonts.sansSemiBold },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 2 },
  warnBox: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 14, marginBottom: 4 },
  warnText: { color: colors.danger, fontSize: 13, fontFamily: fonts.sans, lineHeight: 18 },
  fab: {
    position: "absolute", right: 20, bottom: 24,
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary,
    alignItems: "center", justifyContent: "center",
    elevation: 4, shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
});
