"use server";

import { withUser } from "@/lib/auth/middleware";

import { createCheckoutSession } from "./stripe";

export const checkoutAction = withUser(async (formData, user) => {
  const priceId = formData.get("priceId") as string;
  await createCheckoutSession({ user, priceId });
});
