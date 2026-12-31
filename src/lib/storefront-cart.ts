import type { CartItem, DeliveryType, MealDTO, MealVariationSelection } from "@/types";
import type { DeliverySettingsSnapshot } from "./delivery-settings";
import { createCustomisedCartItem, isDrinksMeal, isMasaMeal, isToppingsMeal } from "./meal-variations";

export const money = (value: number) => Math.round(value * 100) / 100;

export function minimumOrder(type: DeliveryType, settings: DeliverySettingsSnapshot) {
  return type === "CARDIFF" ? settings.minOrderCardiff : type === "POSTAGE" ? settings.minOrderPostage : 0;
}

export function deliveryEnabled(type: DeliveryType, settings: DeliverySettingsSnapshot) {
  return type === "PICKUP" || (type === "CARDIFF" ? settings.cardiffDeliveryEnabled : settings.postageAvailable);
}

export function individualGroup(meal: MealDTO) {
  const names = isDrinksMeal(meal) ? ["drink", "type"]
    : isMasaMeal(meal) ? ["size", "type"]
    : isToppingsMeal(meal) ? ["topping", "type"] : [];
  return meal.variationGroups.find(group => names.includes(group.name.toLowerCase()));
}

// Keep the original group and option IDs even for separately adjustable drinks and sides.
export function selectedLines(meal: MealDTO, selection: MealVariationSelection) {
  const group = individualGroup(meal);
  const lines = group
    ? (selection[group.id] ?? []).map(id =>
        createCustomisedCartItem(meal, { ...selection, [group.id]: [id] }))
    : [createCustomisedCartItem(meal, selection)];
  return lines.filter(line => line.unitPrice > 0);
}

// Only IDs and quantities are authoritative in a saved or submitted basket.
export function priceLine(meal: MealDTO | undefined, input: CartItem): CartItem | null {
  if (!meal?.isAvailable || meal.stockStatus === "SOLD_OUT" ||
      !Number.isSafeInteger(input.quantity) || input.quantity < 1 ||
      !Array.isArray(input.selections)) return null;
  const selection: MealVariationSelection = {};
  const individual = individualGroup(meal);
  for (const group of meal.variationGroups) {
    const ids = input.selections.find(s => s?.groupId === group.id)?.optionIds ?? [];
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length ||
        ((group.selectionType === "SINGLE" || group === individual) && ids.length !== 1) ||
        ids.some(id => !group.options.some(opt => opt.id === id))) return null;
    selection[group.id] = ids;
  }
  const line = createCustomisedCartItem(meal, selection);
  if (line.selections.length !== input.selections.length || line.unitPrice <= 0) return null;
  return { ...line, quantity: input.quantity };
}

export function mealPhoto(meal: MealDTO) {
  if (meal.imageUrl && !meal.imageUrl.endsWith("name=Logo.jpeg")) return meal.imageUrl;
  const photos: [RegExp, string][] = [
    [/lamb/i, "lamb-suya"], [/chicken/i, "chicken-suya"], [/beef/i, "beef-suya"],
    [/masa/i, "masa-sauce"], [/drink|zobo|kunu|fura/i, "northern-drinks"],
    [/corn|topping/i, "roasted-corn-toppings"],
  ];
  const photo = photos.find(([pattern]) => pattern.test(meal.name));
  return photo ? "/images/" + photo[1] + ".jpg" : "/icons/icon-192.png";
}
