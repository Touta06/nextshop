const CURRENCY = "TND"; // change en "TND" ou "USD" si tu veux
const LOCALE = "fr-FR";

export function formatPrice(cents: number) {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
  }).format(cents / 100);
}
