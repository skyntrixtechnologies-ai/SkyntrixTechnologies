import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";
import ContactPipelineBoard from "./ContactPipelineBoard";
import LeadPipelineBoard from "./LeadPipelineBoard";

const TABS = [
  { key: "sales", label: "Sales Pipeline" },
  { key: "leads", label: "Lead Pipeline" },
];

export default function PipelineScreen({ navigation }) {
  const [tab, setTab] = useState("sales");

  return (
    <Screen padded={false}>
      <View style={styles.tabBar}>
        {TABS.map((t) => (
          <Pressable key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, tab === t.key && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === "sales" ? <ContactPipelineBoard navigation={navigation} /> : <LeadPipelineBoard navigation={navigation} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabBar: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingTop: 16 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontSize: 13, fontFamily: fonts.sansSemiBold, color: colors.inkMuted },
  tabTextActive: { color: colors.white },
});
