import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ReceiptsListScreen from "../screens/receipts/ReceiptsListScreen";
import ReceiptDetailScreen from "../screens/receipts/ReceiptDetailScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function ReceiptsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="ReceiptsList" component={ReceiptsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ReceiptDetail" component={ReceiptDetailScreen} options={{ title: "Receipt" }} />
    </Stack.Navigator>
  );
}
