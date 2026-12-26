import { Alert } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import DashboardStack from "./DashboardStack";
import LeadsStack from "./LeadsStack";
import PipelineScreen from "../screens/pipeline/PipelineScreen";
import MoreScreen from "../screens/MoreScreen";
import QuickAddPlaceholder from "../screens/QuickAddPlaceholder";
import FloatingTabBar from "../components/FloatingTabBar";

const Tab = createBottomTabNavigator();

// The center "Add" button opens this instead of ever navigating to its own
// tab. `navigation` here is MainTabs' own prop — the "Tabs" screen's
// navigation object in the outer root stack (AppRoot.js) — so these targets
// (siblings of "Tabs", not of this tab navigator) are reached directly, no
// getParent() needed.
const openQuickAdd = (navigation) => {
  Alert.alert("Quick Add", "What would you like to create?", [
    { text: "New Lead Contact", onPress: () => navigation.navigate("LeadContacts", { screen: "LeadContactForm", params: { contact: null } }) },
    { text: "New Quotation", onPress: () => navigation.navigate("Quotations", { screen: "QuotationForm", params: {} }) },
    { text: "New Invoice", onPress: () => navigation.navigate("Invoices", { screen: "InvoiceForm", params: {} }) },
    { text: "New Requirement", onPress: () => navigation.navigate("Requirements", { screen: "RequirementPickContact" }) },
    { text: "Cancel", style: "cancel" },
  ]);
};

export default function MainTabs({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="Leads" component={LeadsStack} />
      <Tab.Screen
        name="Add"
        component={QuickAddPlaceholder}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            openQuickAdd(navigation);
          },
        }}
      />
      <Tab.Screen name="Pipeline" component={PipelineScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
