export type SourceStatus = "live" | "error";

export type Trader = {
  id: string;
  name: string;
  cost: number;
  whaleScore: number;
  market: string;
};

export type Trade = {
  traderId: string;
  market: string;
  side: "LONG" | "SHORT";
  pnl: number;
  timestamp: string;
};

export type Team = {
  id: string;
  name: string;
  budget: number;
  roster: Trader[];
};

export type TeamScoreDetail = {
  traderId: string;
  traderName: string;
  points: number;
};

export type TeamScore = {
  teamName: string;
  total: number;
  details: TeamScoreDetail[];
};

export type DataStatus = {
  liveConfigured: boolean;
  whaleSource: SourceStatus;
  tradesSource: SourceStatus;
  lastError: string;
};
