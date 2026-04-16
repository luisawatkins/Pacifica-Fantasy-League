import type { Team, TeamScore, Trade, Trader } from "./lib/types";

const STARTING_BUDGET = 100;
const ROSTER_SIZE = 5;

export const SETTINGS = {
  STARTING_BUDGET,
  ROSTER_SIZE
} as const;

export function canDraft(team: Team, trader: Trader): { ok: true } | { ok: false; reason: string } {
  if (team.roster.length >= ROSTER_SIZE) return { ok: false, reason: "Roster is full." };
  if (team.budget < trader.cost) return { ok: false, reason: "Not enough budget." };
  if (team.roster.some((t) => t.id === trader.id)) return { ok: false, reason: "Trader already drafted." };
  return { ok: true };
}

export function draftTrader(team: Team, trader: Trader): { ok: true; team: Team } | { ok: false; reason: string } {
  const validation = canDraft(team, trader);
  if (!validation.ok) return validation;

  team.roster.push(trader);
  team.budget -= trader.cost;
  return { ok: true, team };
}

export function scoreTeam(team: Team, tradeTape: Trade[]): TeamScore {
  const scoreByTraderId = new Map<string, number>();

  for (const trade of tradeTape) {
    const current = scoreByTraderId.get(trade.traderId) || 0;
    scoreByTraderId.set(trade.traderId, current + trade.pnl);
  }

  let total = 0;
  const details = team.roster.map((trader) => {
    const points = Number((scoreByTraderId.get(trader.id) || 0).toFixed(2));
    total += points;
    return {
      traderId: trader.id,
      traderName: trader.name,
      points
    };
  });

  return {
    teamName: team.name,
    total: Number(total.toFixed(2)),
    details
  };
}

export function buildLeaderboard(teams: Team[], tradeTape: Trade[]): TeamScore[] {
  return teams
    .map((team) => scoreTeam(team, tradeTape))
    .sort((a, b) => b.total - a.total);
}
