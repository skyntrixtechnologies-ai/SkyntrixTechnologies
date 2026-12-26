import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabs from "./MainTabs";
import { createCrudStack } from "./CrudStack";
import { servicesConfig, portfolioConfig, teamConfig, testimonialsConfig, blogConfig } from "../screens/crud/crudConfigs";
import LeadContactsStack from "./LeadContactsStack";
import RequirementsStack from "./RequirementsStack";
import QuotationsStack from "./QuotationsStack";
import InvoicesStack from "./InvoicesStack";
import ReceiptsStack from "./ReceiptsStack";
import AdminsStack from "./AdminsStack";
import CareersScreen from "../screens/careers/CareersScreen";
import NewsletterScreen from "../screens/newsletter/NewsletterScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

// Same "created once at module scope" reasoning as the old AppDrawer.js —
// inline createCrudStack(...) calls in JSX would make a new component type
// every render, which React Navigation treats as unmount/remount.
const ServicesStack = createCrudStack(servicesConfig);
const PortfolioStack = createCrudStack(portfolioConfig);
const TeamStack = createCrudStack(teamConfig);
const TestimonialsStack = createCrudStack(testimonialsConfig);
const BlogStack = createCrudStack(blogConfig);

const plainHeaderOptions = {
  headerStyle: { backgroundColor: colors.white },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
};

/**
 * Replaces the old drawer: MainTabs (Dashboard/Leads/Add/Pipeline/More) is
 * the primary surface, and MoreScreen's rows push into these sibling stacks —
 * every section the drawer used to list is still here, just reached through
 * More instead of a side menu.
 */
export default function AppRoot() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="LeadContacts" component={LeadContactsStack} />
      <Stack.Screen name="Quotations" component={QuotationsStack} />
      <Stack.Screen name="Invoices" component={InvoicesStack} />
      <Stack.Screen name="Receipts" component={ReceiptsStack} />
      <Stack.Screen name="Requirements" component={RequirementsStack} />
      <Stack.Screen name="Services" component={ServicesStack} />
      <Stack.Screen name="Portfolio" component={PortfolioStack} />
      <Stack.Screen name="Team" component={TeamStack} />
      <Stack.Screen name="Testimonials" component={TestimonialsStack} />
      <Stack.Screen name="Blog" component={BlogStack} />
      <Stack.Screen name="Careers" component={CareersScreen} options={{ headerShown: true, title: "Applications", ...plainHeaderOptions }} />
      <Stack.Screen name="Newsletter" component={NewsletterScreen} options={{ headerShown: true, ...plainHeaderOptions }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, ...plainHeaderOptions }} />
      <Stack.Screen name="Admins" component={AdminsStack} />
    </Stack.Navigator>
  );
}
