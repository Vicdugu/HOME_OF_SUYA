import { prisma } from "@/lib/prisma";
import { mergePromoCodeVisibility } from "@/lib/promo-code-visibility";

export async function validatePromo(code: string, subtotal: number) {
  if (!code) {
    return { valid: false as const, message: "Enter a promo code" };
  }

  const promo = await prisma.promoCode.findFirst({
    where: { code, isActive: true },
  });

  const [promoWithVisibility] = promo ? await mergePromoCodeVisibility([promo]) : [null];

  if (!promoWithVisibility || promoWithVisibility.isHidden) {
    return { valid: false as const, message: "Invalid promo code" };
  }

  const now = new Date();
  if (promoWithVisibility.expiresAt && promoWithVisibility.expiresAt < now) {
    return {
      valid: false as const,
      message: "This promo code has expired",
    };
  }

  if (promoWithVisibility.maxUses !== null && promoWithVisibility.usedCount >= promoWithVisibility.maxUses) {
    return {
      valid: false as const,
      message: "This promo code has reached its usage limit",
    };
  }

  if (subtotal < promoWithVisibility.minOrder) {
    return {
      valid: false as const,
      message: `Minimum order of £${promoWithVisibility.minOrder.toFixed(2)} required`,
    };
  }

  const discount =
    promoWithVisibility.discountType === "PERCENT"
      ? Math.round(subtotal * (promoWithVisibility.discountValue / 100) * 100) / 100
      : promoWithVisibility.discountValue;

  return {
    valid: true as const,
    id: promoWithVisibility.id,
    code,
    discountType: promoWithVisibility.discountType,
    discountValue: promoWithVisibility.discountValue,
    discount: Math.min(discount, subtotal),
    message:
      promoWithVisibility.discountType === "PERCENT"
        ? `${promoWithVisibility.discountValue}% discount applied`
        : `£${promoWithVisibility.discountValue.toFixed(2)} discount applied`,
  };
}
