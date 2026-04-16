import { NextResponse } from "next/server";
import { getRecentTrades } from "../../../pacifica";

export async function GET() {
  try {
    const trades = await getRecentTrades();
    return NextResponse.json({ trades });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load live trade tape.";
    return NextResponse.json({ trades: [], warning: message });
  }
}
