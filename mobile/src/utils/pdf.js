import { Linking } from "react-native";
import { adminGet } from "../api/client";

// No PDF viewer/print/share library is installed in this app (deliberate —
// see mobile/README), so "download" always means "open the file's URL in the
// system browser". The admin API's protected :id/download routes need a
// Bearer header the system browser can't send, so each document type instead
// exposes a short-lived, HMAC-signed /uploads link (server/utils/
// documentAccess.js) that works with no auth at all:
//  - quotation/receipt: `downloadUrl` is already signed on the detail response.
//  - invoice: has its own public share endpoint; sign its pdfUrl via that.
export const openQuotationPdf = (quotation) => openUrl(quotation?.downloadUrl);
export const openReceiptPdf = (receipt) => openUrl(receipt?.downloadUrl);

export const openInvoicePdf = async (invoice) => {
  if (!invoice?.shareToken) return openUrl(invoice?.downloadUrl);
  const res = await adminGet(`/invoices/share/${invoice._id}`, { t: invoice.shareToken });
  return openUrl(res.data?.pdfUrl);
};

const openUrl = (url) => {
  if (!url) throw new Error("No PDF is available for this document yet.");
  return Linking.openURL(url);
};
