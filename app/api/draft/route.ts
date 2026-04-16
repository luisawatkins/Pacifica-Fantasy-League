import { NextResponse } from "next/server";
import { draftTrader } from "../../../engine";
import { getWhaleBoard } from "../../../pacifica";
import { teams } from "../../../lib/game-state";

type DraftPayload = { teamId?: string; traderId?: string };

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as DraftPayload;
    const { teamId, traderId } = payload;
    if (!teamId || !traderId) {
      return NextResponse.json({ error: "Missing teamId or traderId." }, { status: 400 });
    }

    const team = teams.find((candidate) => candidate.id === teamId);
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const traders = await getWhaleBoard();
    const trader = traders.find((candidate) => candidate.id === traderId);
    if (!trader) {
      return NextResponse.json({ error: "Trader not found" }, { status: 404 });
    }

    const result = draftTrader(team, trader);
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 400 });
    }

    return NextResponse.json({ team });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to draft trader.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
