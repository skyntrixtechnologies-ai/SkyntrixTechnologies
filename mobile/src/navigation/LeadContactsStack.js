import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LeadContactsListScreen from "../screens/lead-contacts/LeadContactsListScreen";
import LeadContactDetailScreen from "../screens/lead-contacts/LeadContactDetailScreen";
import LeadContactFormScreen from "../screens/lead-contacts/LeadContactFormScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function LeadContactsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="LeadContactsList" component={LeadContactsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="LeadContactDetail" component={LeadContactDetailScreen} options={{ title: "Contact" }} />
      <Stack.Screen name="LeadContactForm" component={LeadContactFormScreen} />
    </Stack.Navigator>
  );
}
