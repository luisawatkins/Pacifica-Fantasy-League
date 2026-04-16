import { SETTINGS } from "../engine";
import type { Team } from "./types";

export const teamId = "team-a";

export const teams: Team[] = [
  { id: teamId, name: "You", budget: SETTINGS.STARTING_BUDGET, roster: [] },
  { id: "team-b", name: "MarketMakers", budget: SETTINGS.STARTING_BUDGET, roster: [] },
  { id: "team-c", name: "FundingHunters", budget: SETTINGS.STARTING_BUDGET, roster: [] }
];
