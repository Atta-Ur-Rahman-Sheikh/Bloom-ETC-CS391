export const OCCASIONS = [
  { key: "birthday", label: "Birthday", emoji: "🎂" },
  { key: "anniversary", label: "Anniversary", emoji: "💞" },
  { key: "graduation", label: "Graduation", emoji: "🎓" },
  { key: "congrats", label: "Congratulations", emoji: "🎉" },
  { key: "apology", label: "Apology", emoji: "🙏" },
  { key: "get-well", label: "Get well soon", emoji: "🌤️" },
  { key: "thank-you", label: "Thank you", emoji: "💐" },
  { key: "just-because", label: "Just because", emoji: "✨" },
  { key: "event", label: "Event / society", emoji: "🏛️" },
] as const;

export type OccasionKey = (typeof OCCASIONS)[number]["key"];

export const STYLES = [
  { key: "romantic", label: "Romantic", hint: "Soft, lush, lots of roses" },
  { key: "cheerful", label: "Bright & cheerful", hint: "Bold colours, sunflowers, daisies" },
  { key: "elegant", label: "Elegant", hint: "Refined, white and pastel tones" },
  { key: "classic", label: "Classic", hint: "A timeless mixed bouquet" },
  { key: "minimal", label: "Minimal", hint: "A few statement stems" },
] as const;

export type StyleKey = (typeof STYLES)[number]["key"];

export const COLOR_FAMILIES = [
  { key: "red", label: "Red", hex: "#c81d3a" },
  { key: "pink", label: "Pink", hex: "#f08bb0" },
  { key: "white", label: "White", hex: "#f7f3ee" },
  { key: "yellow", label: "Yellow", hex: "#f6c445" },
  { key: "orange", label: "Orange", hex: "#f08a3c" },
  { key: "purple", label: "Purple", hex: "#8e5bb5" },
  { key: "blue", label: "Blue", hex: "#5b8fd6" },
] as const;

export const RECIPIENTS = [
  { key: "partner", label: "Partner / spouse" },
  { key: "friend", label: "Friend" },
  { key: "family", label: "Family member" },
  { key: "teacher", label: "Teacher / faculty" },
  { key: "colleague", label: "Society / colleague" },
] as const;

export type RecipientKey = (typeof RECIPIENTS)[number]["key"];

export const ORDER_STATUSES = [
  { key: "REQUESTED", label: "Requested", hint: "We're checking availability with our florist." },
  { key: "CONFIRMED", label: "Confirmed", hint: "Availability and final price confirmed. Please complete payment if you haven't." },
  { key: "PREPARING", label: "Being prepared", hint: "Our partner florist is preparing your bouquet." },
  { key: "READY", label: "Ready", hint: "Quality-checked and ready for pickup or out for delivery." },
  { key: "COMPLETED", label: "Handed over", hint: "Delivered or picked up. Enjoy!" },
  { key: "CANCELLED", label: "Cancelled", hint: "This order was cancelled." },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["key"];

export const PAYMENT_METHODS = [
  { key: "CASH", label: "Cash on pickup / delivery" },
  { key: "JAZZCASH", label: "JazzCash transfer" },
  { key: "EASYPAISA", label: "Easypaisa transfer" },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["key"];

export const PAYMENT_STATUSES = ["UNPAID", "PAID", "REFUNDED"] as const;

export const SUPPORT_TOPICS = [
  { key: "ORDER", label: "Question about my order" },
  { key: "CANCEL", label: "Cancel or change an order" },
  { key: "DAMAGED", label: "Damaged or wrong bouquet" },
  { key: "OTHER", label: "Something else" },
] as const;

/** Custom bouquets: florist arrangement & handling charge. */
export const ARRANGEMENT_FEE = { price: 150, cost: 100 };
export const CUSTOM_MIN_STEMS = 3;
export const CUSTOM_MAX_STEMS = 30;
export const CARD_MESSAGE_MAX = 250;

export function statusLabel(key: string) {
  return ORDER_STATUSES.find((s) => s.key === key)?.label ?? key;
}
export function occasionLabel(key: string) {
  return OCCASIONS.find((o) => o.key === key)?.label ?? key;
}
export function paymentLabel(key: string) {
  return PAYMENT_METHODS.find((p) => p.key === key)?.label ?? key;
}
