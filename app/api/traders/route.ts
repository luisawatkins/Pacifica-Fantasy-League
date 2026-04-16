import { NextResponse } from "next/server";
import { getWhaleBoard } from "../../../pacifica";

export async function GET() {
  try {
    const traders = await getWhaleBoard();
    return NextResponse.json({ traders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load live whale board.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
