import { createNativeStackNavigator } from "@react-navigation/native-stack";
import RequirementsListScreen from "../screens/requirements/RequirementsListScreen";
import RequirementPickContactScreen from "../screens/requirements/RequirementPickContactScreen";
import RequirementFormScreen from "../screens/requirements/RequirementFormScreen";
import { colors, fonts } from "../theme/colors";

const Stack = createNativeStackNavigator();

export default function RequirementsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
      }}
    >
      <Stack.Screen name="RequirementsList" component={RequirementsListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="RequirementPickContact" component={RequirementPickContactScreen} options={{ title: "New Requirement" }} />
      <Stack.Screen name="RequirementForm" component={RequirementFormScreen} />
    </Stack.Navigator>
  );
}
