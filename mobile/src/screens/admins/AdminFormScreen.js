import { useLayoutEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { adminPost, adminPut } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { Button, Field, TextField } from "../../components/Ui";
import Screen from "../../components/Screen";
import { colors, fonts } from "../../theme/colors";

const ROLE_OPTIONS = [
  { value: "super-admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "content-manager", label: "Content Manager" },
];

export default function AdminFormScreen({ route, navigation }) {
  const existing = route.params?.admin || null;
  const isEdit = !!existing;
  const { toast } = useToast();

  const [name, setName] = useState(existing?.name || "");
  const [email, setEmail] = useState(existing?.email || "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(existing?.role || "admin");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEdit ? "Edit Admin" : "New Admin" });
  }, [navigation, isEdit]);

  const save = async () => {
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!isEdit && password.trim().length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (isEdit) {
        await adminPut(`/auth/admins/${existing._id}`, { name: name.trim(), role });
      } else {
        await adminPost("/auth/admins", { name: name.trim(), email: email.trim(), password, role });
      }
      toast.ok(isEdit ? "Admin updated" : "Admin created");
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Field label="Name" required>
            <TextField value={name} onChangeText={setName} placeholder="Full name" />
          </Field>
          <Field label="Email" required hint={isEdit ? "Email can't be changed after an account is created." : undefined}>
            <TextField value={email} onChangeText={setEmail} placeholder="name@company.com" keyboardType="email-address" autoCapitalize="none" secureTextEntry={false} />
          </Field>
          {!isEdit ? (
            <Field label="Password" required hint="At least 8 characters.">
              <TextField value={password} onChangeText={setPassword} placeholder="Temporary password" secureTextEntry />
            </Field>
          ) : null}
          <Field label="Role" required hint="Changing role resets this admin's permissions to that role's defaults.">
            <View style={styles.pickerWrap}>
              <Picker selectedValue={role} onValueChange={setRole}>
                {ROLE_OPTIONS.map((o) => (
                  <Picker.Item key={o.value} label={o.label} value={o.value} />
                ))}
              </Picker>
            </View>
          </Field>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title={saving ? "Saving..." : isEdit ? "Save changes" : "Create admin"} onPress={save} loading={saving} style={{ marginTop: 10 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pickerWrap: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.white, overflow: "hidden" },
  error: { color: colors.danger, fontSize: 13, marginTop: 4, fontFamily: fonts.sans },
});
