import { NextResponse } from "next/server";
import { validatePromo } from "@/lib/storefront-promo";

export async function POST(req: Request) {
  const body = await req.json();
  const result = await validatePromo(String(body.code ?? "").trim().toUpperCase(), Number(body.subtotal ?? 0));
  if (!result.valid) return NextResponse.json(result);
  const { id, ...publicResult } = result;
  return NextResponse.json(publicResult);
}
