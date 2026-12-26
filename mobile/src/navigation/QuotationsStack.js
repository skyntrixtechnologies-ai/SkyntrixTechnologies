import { createNativeStackNavigator } from "@react-navigation/native-stack";
import QuotationsListScreen from "../screens/quotations/QuotationsListScreen";
import QuotationDetailScreen from "../screens/quotations/QuotationDetailScreen";
import QuotationFormScreen from "../screens/quotations/QuotationFormScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function QuotationsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="QuotationsList" component={QuotationsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="QuotationDetail" component={QuotationDetailScreen} options={{ title: "Quotation" }} />
      <Stack.Screen name="QuotationForm" component={QuotationFormScreen} />
    </Stack.Navigator>
  );
}
