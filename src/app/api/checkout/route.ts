import Stripe from "stripe";
import { NextRequest } from "next/server";
import { products } from "@/lib/products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  apiVersion: "2026-03-25.dahlia",
});

// Price IDs live server-side only. Client code never sees these env vars
// (they are not NEXT_PUBLIC_), so the client sends product ids and we map
// them here.
const PRICE_IDS: Record<string, string | undefined> = {
  chuckurrito: process.env.STRIPE_PRICE_CHUCKURRITO,
  "hosting-1mo": process.env.STRIPE_PRICE_HOSTING_1MO,
  "support-1hr": process.env.STRIPE_PRICE_SUPPORT_1HR,
  "moral-support-1hr": process.env.STRIPE_PRICE_MORAL_SUPPORT,
  // $1/month price; quantity = dollars per month (see Product.payWhatYouWant).
  "chuck-in-your-corner": process.env.STRIPE_PRICE_CORNER,
};

const MAX_PWYW_DOLLARS = 999;

interface LineItem {
  productId: string;
  quantity: number;
}

export async function POST(request: NextRequest) {
  const { items } = (await request.json()) as { items: LineItem[] };

  if (!items || items.length === 0) {
    return Response.json({ error: "No items in cart" }, { status: 400 });
  }

  const lineItems: NonNullable<
    NonNullable<Parameters<typeof stripe.checkout.sessions.create>[0]>["line_items"]
  > = [];
  // Yearly lines, added once we know which Stripe product they belong to.
  const yearlyItems: { monthlyPrice: string; unitAmount: number }[] = [];
  const intervals = new Set<"month" | "year">();
  let hasPayWhatYouCan = false;
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    // A yearly version has no Stripe price of its own; it goes by the monthly one.
    const price = PRICE_IDS[product?.yearlyOf ?? item.productId];
    if (product?.soldOut) {
      return Response.json(
        { error: `${product.name} is currently out of stock. Please remove it from your cart.` },
        { status: 400 },
      );
    }
    if (!product || !price) {
      console.error(`checkout: no Stripe price configured for product "${item.productId}"`);
      return Response.json(
        { error: `Product "${item.productId}" is not available for checkout` },
        { status: 400 },
      );
    }
    let quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    if (product.recurring) intervals.add(product.recurring);
    if (product.price === 0) hasPayWhatYouCan = true;
    if (product.payWhatYouWant) quantity = Math.min(quantity, MAX_PWYW_DOLLARS);
    if (product.yearlyOf) {
      yearlyItems.push({ monthlyPrice: price, unitAmount: product.price * quantity });
    } else if (product.payWhatYouWant) {
      // Let the customer change their monthly amount on the Stripe page too.
      lineItems.push({
        price,
        quantity,
        adjustable_quantity: { enabled: true, minimum: 1, maximum: MAX_PWYW_DOLLARS },
      });
    } else {
      lineItems.push({ price, quantity });
    }
  }

  const hasRecurring = intervals.size > 0;

  // One Stripe subscription has one billing period.
  if (intervals.size > 1) {
    return Response.json(
      {
        error:
          "Monthly and yearly subscriptions can't be combined in one checkout. Please check them out separately.",
      },
      { status: 400 },
    );
  }

  // Stripe only allows customer-chosen amounts in one-time payment mode.
  if (hasRecurring && hasPayWhatYouCan) {
    return Response.json(
      {
        error:
          "Subscriptions can't be combined with the pay-what-you-can hour in one checkout. Please check them out separately.",
      },
      { status: 400 },
    );
  }

  const origin = request.headers.get("origin") ?? "https://chuck.support";

  try {
    // Charge the whole year as one amount on the monthly price's own product,
    // so both versions sit under one product in Stripe.
    for (const { monthlyPrice, unitAmount } of yearlyItems) {
      const { product, currency } = await stripe.prices.retrieve(monthlyPrice);
      lineItems.push({
        price_data: {
          currency,
          product: typeof product === "string" ? product : product.id,
          recurring: { interval: "year" },
          unit_amount: unitAmount,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: hasRecurring ? "subscription" : "payment",
      line_items: lineItems,
      success_url: `${origin}/buy-support?success=1`,
      cancel_url: `${origin}/buy-support?canceled=1`,
      billing_address_collection: "required",
      metadata: {
        source: "chuck.support",
      },
    });
    return Response.json({ url: session.url });
  } catch (err) {
    console.error("checkout: Stripe session creation failed", err);
    return Response.json({ error: "Unable to start checkout" }, { status: 502 });
  }
}
