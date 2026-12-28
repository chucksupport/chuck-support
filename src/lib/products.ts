export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // in cents
  priceDisplay: string;
  category: string;
  emoji?: string;
  /** Set for subscription products; Stripe Checkout runs in subscription mode. */
  recurring?: "month" | "year";
  /**
   * Pay-what-you-want subscription. Stripe Checkout cannot take a
   * customer-chosen amount on a recurring price, so the Stripe price is
   * $1/month and the cart quantity is the number of dollars per month.
   */
  payWhatYouWant?: boolean;
  /**
   * Id of the monthly product this is the pay-for-a-year version of. It has no
   * card of its own; the monthly product's card offers it as a switch. The
   * cart quantity is still dollars per month, so `price` is $1 x 12 months.
   */
  yearlyOf?: string;
  /**
   * Temporarily out of stock. The shop shows the product but won't add it
   * to the cart, and /api/checkout rejects it. Remove the flag to restock.
   */
  soldOut?: boolean;
}

export function isSoldOut(productId: string): boolean {
  return products.some((p) => p.id === productId && p.soldOut);
}

/**
 * Stripe's own page where subscribers cancel, change their card or get receipts.
 * They sign in with a link sent to the email they paid with. What it allows is
 * set in Stripe under Settings > Billing > Customer portal.
 */
export const MANAGE_SUBSCRIPTION_URL =
  "https://billing.stripe.com/p/login/8x2cN5btI8Vlau64GC2go00";

export const products: Product[] = [
  {
    id: "chuckurrito",
    name: "Chuckurrito",
    description:
      "A legendary hand-crafted burrito made with love and good vibes. Fuel for the soul.",
    price: 1000,
    priceDisplay: "$10.00",
    category: "Food",
    emoji: "🌯",
    soldOut: true,
  },
  {
    id: "hosting-1mo",
    name: "Hosting – Monthly",
    description:
      "Reliable web hosting managed by Chuck, billed monthly. Includes setup, monitoring, and basic support. Cancel anytime.",
    price: 5000,
    priceDisplay: "$50.00/mo",
    recurring: "month",
    category: "Hosting",
    emoji: "🖥️",
  },
  {
    id: "support-1hr",
    name: "1 Hour of Support",
    description:
      "One hour of hands-on tech support from Chuck. Troubleshooting, setup, debugging, consulting — whatever you need.",
    price: 10000,
    priceDisplay: "$100.00",
    category: "Support",
    emoji: "🛠️",
  },
  {
    id: "moral-support-1hr",
    name: "Hour of Moral Support",
    description:
      "Sometimes you just need someone in your corner. Chuck will listen, encourage, and help you think through anything.",
    price: 0,
    priceDisplay: "Pay what you can",
    category: "Support",
    emoji: "💙",
  },
  {
    id: "chuck-in-your-corner",
    name: "Chuck in Your Corner",
    description:
      "Ongoing moral support. Pay whatever feels right, by the month or for a whole year up front. Chuck stays in your corner, you stay sane. Cancel anytime.",
    price: 100,
    priceDisplay: "You pick",
    recurring: "month",
    payWhatYouWant: true,
    category: "Support",
    emoji: "🥊",
  },
  {
    id: "chuck-in-your-corner-year",
    name: "Chuck in Your Corner",
    description: "Twelve months of Chuck in Your Corner, paid up front.",
    price: 1200,
    priceDisplay: "You pick",
    recurring: "year",
    payWhatYouWant: true,
    yearlyOf: "chuck-in-your-corner",
    category: "Support",
    emoji: "🥊",
  },
];
