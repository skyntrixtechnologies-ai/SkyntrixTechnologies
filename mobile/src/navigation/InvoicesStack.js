import { createNativeStackNavigator } from "@react-navigation/native-stack";
import InvoicesListScreen from "../screens/invoices/InvoicesListScreen";
import InvoiceDetailScreen from "../screens/invoices/InvoiceDetailScreen";
import InvoiceFormScreen from "../screens/invoices/InvoiceFormScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function InvoicesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="InvoicesList" component={InvoicesListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: "Invoice" }} />
      <Stack.Screen name="InvoiceForm" component={InvoiceFormScreen} />
    </Stack.Navigator>
  );
}
