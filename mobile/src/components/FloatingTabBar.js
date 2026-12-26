import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "./Icon";
import { colors, fonts, primaryGradient, shadows } from "../theme/colors";

const ICON_BY_ROUTE = { Dashboard: "house", Leads: "users", Pipeline: "diagram-project", More: "grip" };
const LABEL_BY_ROUTE = { Dashboard: "Home", Leads: "Leads", Pipeline: "Pipeline", More: "More" };

/**
 * Floating pill-shaped tab bar with a raised circular center action button.
 * "Add" is a real Tab.Screen (createBottomTabNavigator requires one), but its
 * `tabPress` listener (set on the Tab.Screen in MainTabs.js) calls
 * preventDefault() and opens a quick-create action sheet instead of ever
 * navigating anywhere — so `navigation.navigate` below never actually fires
 * for it, exactly mirroring the reference design's center button.
 */
export default function FloatingTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={[styles.bar, shadows.card]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          if (route.name === "Add") {
            return (
              <View key={route.key} style={styles.centerSlot} pointerEvents="box-none">
                <Pressable onPress={onPress} style={styles.centerButtonWrap}>
                  <LinearGradient colors={primaryGradient.colors} locations={primaryGradient.locations} start={primaryGradient.start} end={primaryGradient.end} style={[styles.centerButton, shadows.soft]}>
                    <Icon name="plus" size={20} color={colors.white} />
                  </LinearGradient>
                </Pressable>
              </View>
            );
          }

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <Icon name={ICON_BY_ROUTE[route.name]} size={17} color={isFocused ? colors.primary : colors.inkFaint} />
              <Text style={[styles.label, { color: isFocused ? colors.primary : colors.inkFaint }]}>{LABEL_BY_ROUTE[route.name]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const BAR_HEIGHT = 64;
const CENTER_SIZE = 56;

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    height: BAR_HEIGHT,
    width: "92%",
    maxWidth: 420,
    backgroundColor: colors.white,
    borderRadius: BAR_HEIGHT / 2,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  label: { fontSize: 10.5, fontFamily: fonts.sansSemiBold },
  centerSlot: { flex: 1, alignItems: "center" },
  centerButtonWrap: { position: "absolute", bottom: BAR_HEIGHT / 2 - 6 },
  centerButton: { width: CENTER_SIZE, height: CENTER_SIZE, borderRadius: CENTER_SIZE / 2, alignItems: "center", justifyContent: "center" },
});
