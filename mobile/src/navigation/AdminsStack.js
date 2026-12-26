import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminsListScreen from "../screens/admins/AdminsListScreen";
import AdminFormScreen from "../screens/admins/AdminFormScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function AdminsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="AdminsList" component={AdminsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AdminForm" component={AdminFormScreen} />
    </Stack.Navigator>
  );
}
