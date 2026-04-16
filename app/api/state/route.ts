import { NextResponse } from "next/server";
import { buildLeaderboard } from "../../../engine";
import { getDataStatus, getRecentTrades } from "../../../pacifica";
import { teams } from "../../../lib/game-state";

export async function GET() {
  try {
    const trades = await getRecentTrades();
    const leaderboard = buildLeaderboard(teams, trades);
    const dataStatus = getDataStatus();
    return NextResponse.json({ teams, leaderboard, dataStatus, updatedAt: new Date().toISOString() });
  } catch (error) {
    const dataStatus = getDataStatus();
    const leaderboard = buildLeaderboard(teams, []);
    const message = error instanceof Error ? error.message : "Failed to load live state.";
    return NextResponse.json({
      teams,
      leaderboard,
      dataStatus,
      updatedAt: new Date().toISOString(),
      warning: message
    });
  }
}
