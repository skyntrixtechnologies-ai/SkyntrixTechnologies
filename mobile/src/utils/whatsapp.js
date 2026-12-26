import { Linking } from "react-native";

// Every WhatsApp send/resend endpoint (lead-contacts, quotations, invoices,
// receipts) returns one of status: "success" | "fallback" | "template" |
// "failed" — "fallback" means the Cloud API isn't configured and the admin
// must finish sending via a wa.me link themselves. The web admin checks this
// on every call site; without it mobile would show "sent" even when nothing
// went out.
export const handleSendResult = async (res, toast, { successMsg } = {}) => {
  const data = res?.data || {};
  if (data.status === "fallback" && data.waUrl) {
    await Linking.openURL(data.waUrl).catch(() => {});
    toast.info("WhatsApp Web opened - Cloud API not configured");
  } else if (data.status === "success") {
    toast.ok(successMsg || "WhatsApp message sent");
  } else if (data.status === "template") {
    toast.info("Template sent - the PDF will be delivered automatically when the client replies");
  } else {
    toast.error("WhatsApp send failed");
  }
  return data;
};
