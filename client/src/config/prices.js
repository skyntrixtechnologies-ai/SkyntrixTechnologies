// Approved starting prices (INR). Change them here only: the pricing page, FAQs,
// service pages, structured data and enquiry messages all read these values.
const START = { website: 9999, app: 15000 };

const inr = (amount) => `₹${amount.toLocaleString("en-IN")}`;

export const WEBSITE_FROM = inr(START.website);
export const APP_FROM = inr(START.app);

// Services whose "starting from" price is set here rather than in the admin.
export const SERVICE_PRICE_FROM = {
  "website-development": WEBSITE_FROM,
  "mobile-app-development": APP_FROM,
};
