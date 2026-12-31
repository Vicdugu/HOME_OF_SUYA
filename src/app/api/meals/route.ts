import { NextResponse } from "next/server";
import { storefrontMeals } from "@/lib/storefront-meals";

export async function GET() {
  return NextResponse.json(await storefrontMeals());
}
