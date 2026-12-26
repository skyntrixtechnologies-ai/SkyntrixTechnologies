import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Card, PageHeader } from "../components/Ui";
import Screen from "../components/Screen";
import Icon from "../components/Icon";
import { colors, fonts, TAB_BAR_CLEARANCE } from "../theme/colors";

// Everything that isn't a primary bottom tab (Dashboard, Leads, Pipeline,
// Quick Add) lives here instead — same set of sections the old drawer had,
// just reached one tap further in now that the drawer is gone.
const SECTIONS = [
  {
    title: "Sales",
    items: [
      { route: "LeadContacts", label: "Lead Contacts", icon: "address-book" },
      { route: "Quotations", label: "Quotations", icon: "file-signature" },
      { route: "Invoices", label: "Invoices", icon: "file-invoice-dollar" },
      { route: "Receipts", label: "Receipts", icon: "receipt" },
      { route: "Requirements", label: "Requirements", icon: "list-check" },
    ],
  },
  {
    title: "Website content",
    items: [
      { route: "Services", label: "Services", icon: "briefcase" },
      { route: "Portfolio", label: "Portfolio", icon: "images" },
      { route: "Team", label: "Team", icon: "people-group" },
      { route: "Testimonials", label: "Testimonials", icon: "star" },
      { route: "Blog", label: "Blog", icon: "newspaper" },
    ],
  },
  {
    title: "People",
    items: [
      { route: "Careers", label: "Applications", icon: "id-card" },
      { route: "Newsletter", label: "Newsletter", icon: "envelope" },
    ],
  },
  {
    title: "Administration",
    items: [
      { route: "Settings", label: "Settings", icon: "gear" },
      { route: "Admins", label: "Admins", icon: "user-shield" },
    ],
  },
];

export default function MoreScreen({ navigation }) {
  const { admin, logout } = useAuth();
  const { toast } = useToast();

  // These routes live as siblings of the tab navigator (see RootNavigator.js),
  // not inside it — getParent() reaches that outer stack.
  const openSection = (route) => navigation.getParent()?.navigate(route);

  const signOut = async () => {
    await logout();
    toast.info("Signed out");
  };

  return (
    <Screen topInset padded={false}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: TAB_BAR_CLEARANCE }}>
        <PageHeader title="More" subtitle={admin?.name ? `Signed in as ${admin.name}` : undefined} />
        {SECTIONS.map((section) => (
          <View key={section.title} style={{ marginBottom: 18 }}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card noPad>
              {section.items.map((item, i) => (
                <Pressable
                  key={item.route}
                  onPress={() => openSection(item.route)}
                  style={[styles.row, i < section.items.length - 1 && styles.rowBorder]}
                >
                  <View style={styles.iconBox}><Icon name={item.icon} size={14} color={colors.primary} /></View>
                  <Text style={styles.rowLabel}>{item.label}</Text>
                  <Icon name="chevron-right" size={12} color={colors.inkFaint} />
                </Pressable>
              ))}
            </Card>
          </View>
        ))}
        <Pressable onPress={signOut} style={styles.signOut}>
          <Icon name="right-from-bracket" size={14} color={colors.danger} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 12, fontFamily: fonts.sansSemiBold, color: colors.inkFaint, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8, marginLeft: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, paddingHorizontal: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.base },
  iconBox: { width: 30, height: 30, borderRadius: 9, backgroundColor: colors.primaryLight, alignItems: "center", justifyContent: "center" },
  rowLabel: { flex: 1, fontSize: 14, fontFamily: fonts.sansSemiBold, color: colors.ink },
  signOut: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14 },
  signOutText: { fontSize: 14, fontFamily: fonts.sansSemiBold, color: colors.danger },
});
