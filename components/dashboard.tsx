"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  Copy,
  Loader2,
  RefreshCw,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { DataStatus, Team, TeamScore, Trade, Trader } from "../lib/types";

const MY_TEAM_ID = "team-a";

type DashboardMode = "home" | "traders" | "team" | "leaderboard" | "tape";

type ApiError = { error?: string };
type StateResponse = {
  teams: Team[];
  leaderboard: TeamScore[];
  dataStatus: DataStatus;
  updatedAt: string;
};
type TradersResponse = { traders: Trader[] };
type TradesResponse = { trades: Trade[] };

function money(n: number) {
  const prefix = n < 0 ? "-$" : "$";
  return `${prefix}${Math.abs(n).toFixed(2)}`;
}

async function getJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options);
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await response.text();
    throw new Error(`Non-JSON response from ${path}: ${text.slice(0, 120)}`);
  }
  const body = (await response.json()) as T & ApiError;
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body;
}

/* ─── Orbital hero graphic ─── */

function HeroOrb({
  traderCount,
  tradeCount,
}: {
  traderCount: number;
  tradeCount: number;
}) {
  return (
    <div className="relative h-[280px] md:h-[400px] flex items-center justify-center">
      {/* Ambient glow */}
      <div className="absolute w-48 h-48 md:w-64 md:h-64 rounded-full bg-btc/15 blur-[80px]" />

      {/* Orbital system — floats as a unit */}
      <div className="animate-float">
        <div className="relative w-56 h-56 md:w-72 md:h-72 preserve-3d">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border border-btc/20 animate-orbit" />
          {/* Inner ring */}
          <div className="absolute inset-[15%] rounded-full border border-gold/20 animate-orbit-reverse" />
          {/* Central orb */}
          <div className="absolute inset-0 m-auto w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-burnt to-btc animate-pulse-glow flex items-center justify-center">
            <span className="text-white/90 font-heading font-bold text-lg md:text-2xl select-none">
              ₿
            </span>
          </div>
        </div>
      </div>

      {/* Floating stat: top-right */}
      <div className="absolute top-2 right-0 md:top-4 md:right-4 animate-gentle-bounce z-10">
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl px-3.5 py-2">
          <div className="font-mono text-btc text-lg font-medium">
            {traderCount || "—"}
          </div>
          <div className="text-[10px] text-stardust uppercase tracking-widest font-mono">
            Whales
          </div>
        </div>
      </div>

      {/* Floating stat: bottom-left */}
      <div className="absolute bottom-4 left-0 md:bottom-8 md:left-4 animate-gentle-bounce-delayed z-10">
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl px-3.5 py-2">
          <div className="font-mono text-gold text-lg font-medium">
            {tradeCount || "—"}
          </div>
          <div className="text-[10px] text-stardust uppercase tracking-widest font-mono">
            Trades
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main dashboard ─── */

export default function Dashboard({ mode = "home" }: { mode?: DashboardMode }) {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copyStatus, setCopyStatus] = useState("");

  const pathname = usePathname();

  const myTeam = useMemo(
    () => state?.teams?.find((team) => team.id === MY_TEAM_ID),
    [state]
  );

  const refreshState = useCallback(async () => {
    const next = await getJson<StateResponse>("/api/state", {
      cache: "no-store",
    });
    setState(next);
  }, []);

  const refreshTrades = useCallback(async () => {
    const res = await getJson<TradesResponse>("/api/trades", {
      cache: "no-store",
    });
    setTrades(res.trades);
  }, []);

  useEffect(() => {
    async function bootstrap() {
      try {
        const [traderRes] = await Promise.all([
          getJson<TradersResponse>("/api/traders", { cache: "no-store" }),
          refreshTrades(),
          refreshState(),
        ]);
        setTraders(traderRes.traders);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to initialize dashboard."
        );
      } finally {
        setLoading(false);
      }
    }
    bootstrap();
  }, [refreshState, refreshTrades]);

  useEffect(() => {
    const timer = setInterval(() => {
      Promise.all([refreshTrades(), refreshState()]).catch(() => {});
    }, 25000);
    return () => clearInterval(timer);
  }, [refreshState, refreshTrades]);

  async function onDraft(traderId: string) {
    setError("");
    try {
      await getJson<{ team: Team }>("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: MY_TEAM_ID, traderId }),
      });
      await refreshState();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft request failed.");
    }
  }

  async function onRefreshClick() {
    try {
      await Promise.all([refreshTrades(), refreshState()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh live scores."
      );
    }
  }

  async function onShare() {
    if (!state?.leaderboard?.length) return;
    const top = state.leaderboard[0];
    const mine = state.leaderboard.find((row) => row.teamName === "You");
    const text = `Pacifica Fantasy League: ${
      mine ? `I am at ${money(mine.total)}` : "Live scoring active"
    } | Leader: ${top.teamName} ${money(
      top.total
    )}. Draft smarter with whale intelligence.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus(""), 2200);
    } catch {
      setCopyStatus("Clipboard unavailable");
      setTimeout(() => setCopyStatus(""), 2200);
    }
  }

  const dataStatus = state?.dataStatus;
  const statusLabel = !dataStatus?.liveConfigured
    ? "NOT_CONFIGURED"
    : dataStatus.whaleSource === "live" && dataStatus.tradesSource === "live"
      ? "LIVE"
      : "ERROR";

  const showWhaleBoard = mode === "home" || mode === "traders";
  const showYourTeam = mode === "home" || mode === "team";
  const showLeaderboard = mode === "home" || mode === "leaderboard";
  const showTape = mode === "home" || mode === "tape";

  const pageCopy: Record<
    DashboardMode,
    { title: string; desc: string }
  > = {
    home: {
      title: "Pacifica Fantasy League",
      desc: "Draft real traders, follow smart money, and score points from live Pacifica trade outcomes.",
    },
    traders: {
      title: "Whale Board",
      desc: "Browse high-signal traders and draft them into your roster.",
    },
    team: {
      title: "Your Team",
      desc: "Manage your roster, refresh live scores, and share your standing.",
    },
    leaderboard: {
      title: "Leaderboard",
      desc: "See which fantasy team is currently winning.",
    },
    tape: {
      title: "Recent Pacifica Tape",
      desc: "Track the most recent LONG/SHORT tape and PnL outcomes.",
    },
  };

  const navItems: Array<{ href: string; label: string; activeMode: DashboardMode }> = [
    { href: "/", label: "Home", activeMode: "home" },
    { href: "/traders", label: "Whale Board", activeMode: "traders" },
    { href: "/team", label: "Your Team", activeMode: "team" },
    { href: "/leaderboard", label: "Leaderboard", activeMode: "leaderboard" },
    { href: "/tape", label: "Tape", activeMode: "tape" },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* ── Ambient background blobs ── */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full bg-btc/[0.04] blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-burnt/[0.04] blur-[120px]" />
      </div>

      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Top navigation ── */}
        <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 py-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10">
              <span className="font-mono text-btc font-bold tracking-widest">₿</span>
            </div>
            <div className="leading-tight">
              <div className="font-heading font-semibold text-base text-white">
                Pacifica Fantasy
              </div>
              <div className="font-mono text-[10px] text-stardust uppercase tracking-widest">
                Whale Intelligence
              </div>
            </div>
          </div>

          <nav aria-label="Primary">
            <div className="flex flex-wrap items-center gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center justify-center h-10 px-4 rounded-full border transition-all duration-300",
                      "font-mono text-[10px] uppercase tracking-widest",
                      isActive
                        ? "border-btc/50 bg-btc/10 text-btc shadow-[0_0_20px_-5px_rgba(247,147,26,0.4)]"
                        : "border-white/10 bg-white/5 text-stardust hover:border-btc/30 hover:bg-white/5"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </header>

        {/* ══════════════════════════════════════════════
            HERO
        ══════════════════════════════════════════════ */}
        {mode !== "home" && (
          <section className="relative pt-10 pb-6 md:pt-16 md:pb-8">
            <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" aria-hidden="true" />
            <div className="relative">
              <h1 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl leading-tight">
                <span className="bg-gradient-to-r from-btc to-gold bg-clip-text text-transparent">
                  {pageCopy[mode].title}
                </span>
              </h1>
              <p className="mt-4 text-base md:text-lg text-stardust leading-relaxed max-w-2xl">
                {pageCopy[mode].desc}
              </p>
            </div>
          </section>
        )}

        {mode === "home" ? (
          <section className="relative pt-12 pb-6 md:pt-20 md:pb-10">
          {/* Grid pattern behind hero */}
          <div
            className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative grid items-center gap-8 md:grid-cols-2 md:gap-12">
            {/* Text */}
            <div>
              <h1 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight">
                Pacifica Fantasy League with{" "}
                <span className="bg-gradient-to-r from-btc to-gold bg-clip-text text-transparent">
                  Whale Intelligence
                </span>
              </h1>
              <p className="mt-6 text-base md:text-lg text-stardust leading-relaxed max-w-xl">
                Draft real traders, follow smart money, and score points from
                live Pacifica trade outcomes.
              </p>
            </div>

            {/* Orbital graphic */}
            <HeroOrb
              traderCount={traders.length}
              tradeCount={trades.length}
            />
          </div>
        </section>
        ) : null}

        {/* ══════════════════════════════════════════════
            STATUS STRIP
        ══════════════════════════════════════════════ */}
        <section className="flex flex-wrap items-center gap-2 py-4 border-y border-white/5">
          <Badge>Social &amp; Gamification</Badge>
          <Badge>Analytics &amp; Data</Badge>
          {/* <Badge va riant="accent">Next.js App Router</Badge> */}
          <Badge
            variant={
              statusLabel === "LIVE"
                ? "live"
                : statusLabel === "ERROR"
                  ? "error"
                  : "warning"
            }
          >
            {statusLabel === "LIVE" && (
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-good opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-good" />
              </span>
            )}
            Data: {statusLabel}
          </Badge>
          {state?.updatedAt && (
            <Badge>
              Updated: {new Date(state.updatedAt).toLocaleTimeString()}
            </Badge>
          )}
        </section>

        {/* ── Error banner ── */}
        {error && (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-bad/30 bg-bad/5 px-4 py-3 text-bad">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && (
          <div className="mt-16 flex flex-col items-center gap-4 py-16">
            <Loader2 className="h-8 w-8 text-btc animate-spin" />
            <p className="text-stardust font-mono text-sm tracking-wider uppercase">
              Loading league data…
            </p>
          </div>
        )}

        {/* ══════════════════════════════════════════════
            CARDS GRID
        ══════════════════════════════════════════════ */}
        {!loading && (
          <section
            className={cn(
              "grid gap-6 py-8",
              mode === "home" ? "md:grid-cols-2" : "md:grid-cols-1"
            )}
          >
            {/* ── Whale Board ── */}
            {showWhaleBoard ? (
              <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-burnt/20 border border-burnt/40">
                    <Target className="h-5 w-5 text-btc" />
                  </div>
                  <CardTitle>Whale Board</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {traders.map((trader) => {
                    const inRoster = myTeam?.roster?.some(
                      (p) => p.id === trader.id
                    );
                    const noBudget = (myTeam?.budget ?? 0) < trader.cost;

                    return (
                      <div
                        key={trader.id}
                        className="group rounded-xl border border-white/5 bg-void/60 p-4 transition-all duration-300 hover:border-btc/20"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-heading font-medium text-sm truncate">
                              {trader.name}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="font-mono text-xs text-stardust">
                                {trader.market}
                              </span>
                              <span className="text-dim">·</span>
                              <span className="font-mono text-xs text-gold">
                                ★ {trader.whaleScore}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm text-btc">
                              {trader.cost} pts
                            </div>
                            <div className="font-mono text-[10px] text-stardust mt-0.5">
                              Edge +
                              {Math.max(
                                1,
                                trader.whaleScore - trader.cost
                              ).toFixed(0)}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3">
                          <Button
                            size="sm"
                            variant={inRoster ? "ghost" : "default"}
                            disabled={!myTeam || inRoster || noBudget}
                            onClick={() => onDraft(trader.id)}
                            className="w-full"
                          >
                            {inRoster ? "✓ Drafted" : "Draft Trader"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            ) : null}

            {/* ── Your Team ── */}
            {showYourTeam ? (
              <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-burnt/20 border border-burnt/40">
                    <Users className="h-5 w-5 text-btc" />
                  </div>
                  <CardTitle>Your Team</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {myTeam ? (
                  <div className="space-y-3">
                    {/* Summary bar */}
                    <div className="flex items-center justify-between rounded-xl border border-btc/20 bg-btc/5 p-4">
                      <div>
                        <div className="font-heading font-medium">
                          {myTeam.name}
                        </div>
                        <div className="font-mono text-xs text-stardust mt-1">
                          Roster {myTeam.roster.length}/5
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-lg text-btc font-medium">
                          {myTeam.budget}
                        </div>
                        <div className="font-mono text-[10px] text-stardust uppercase tracking-wider">
                          Budget
                        </div>
                      </div>
                    </div>

                    {/* Roster list */}
                    {myTeam.roster.length > 0 ? (
                      myTeam.roster.map((trader) => (
                        <div
                          key={trader.id}
                          className="flex items-center justify-between rounded-xl border border-white/5 bg-void/60 p-3 transition-all duration-300 hover:border-btc/20"
                        >
                          <div className="flex items-center gap-2">
                            <ChevronRight className="h-3 w-3 text-btc" />
                            <span className="text-sm font-medium">
                              {trader.name}
                            </span>
                          </div>
                          <Badge variant="accent">{trader.market}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-stardust text-sm text-center py-6">
                        Draft traders from the Whale Board to build your roster.
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onRefreshClick}
                        className="flex-1 gap-2"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Refresh
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onShare}
                        className="flex-1 gap-2"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Share
                      </Button>
                    </div>
                    {copyStatus && (
                      <p className="text-center text-xs font-mono text-good">
                        {copyStatus}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 py-10">
                    <Loader2 className="h-5 w-5 text-btc animate-spin" />
                    <span className="text-sm text-stardust">
                      Loading team…
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
            ) : null}

            {/* ── Leaderboard ── */}
            {showLeaderboard ? (
              <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-burnt/20 border border-burnt/40">
                    <Trophy className="h-5 w-5 text-gold" />
                  </div>
                  <CardTitle>Leaderboard</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {state?.leaderboard?.map((row, index) => (
                    <div
                      key={row.teamName}
                      className={cn(
                        "flex items-center justify-between rounded-xl border p-4 transition-all duration-300",
                        index === 0
                          ? "border-gold/30 bg-gold/5 shadow-[0_0_20px_-5px_rgba(255,214,0,0.1)]"
                          : "border-white/5 bg-void/60 hover:border-btc/20"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs font-bold border",
                            index === 0
                              ? "bg-gold/20 text-gold border-gold/40"
                              : index === 1
                                ? "bg-stardust/10 text-stardust border-stardust/30"
                                : index === 2
                                  ? "bg-burnt/10 text-burnt border-burnt/30"
                                  : "bg-white/5 text-stardust border-white/10"
                          )}
                        >
                          {index + 1}
                        </span>
                        <div>
                          <div className="font-heading font-medium text-sm">
                            {row.teamName}
                          </div>
                          <div className="text-xs text-stardust">
                            {row.details?.length
                              ? `${row.details.length} active traders`
                              : "No drafted traders yet"}
                          </div>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-sm font-semibold",
                          index === 0
                            ? "bg-gradient-to-r from-btc to-gold bg-clip-text text-transparent"
                            : "text-foreground"
                        )}
                      >
                        {money(row.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            ) : null}

            {/* ── Recent Pacifica Tape ── */}
            {showTape ? (
              <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-burnt/20 border border-burnt/40">
                    <Activity className="h-5 w-5 text-btc" />
                  </div>
                  <CardTitle>Recent Pacifica Tape</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trades.slice(0, 8).map((trade, index) => (
                    <div
                      key={`${trade.traderId}-${trade.timestamp}-${index}`}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-void/60 p-3 transition-all duration-300 hover:border-btc/20"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-medium text-sm">
                            {trade.market}
                          </span>
                          <Badge
                            variant={
                              trade.side === "LONG" ? "long" : "short"
                            }
                          >
                            {trade.side === "LONG" ? (
                              <ArrowUpRight className="h-3 w-3" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3" />
                            )}
                            {trade.side}
                          </Badge>
                        </div>
                        <div className="font-mono text-[11px] text-stardust mt-1 truncate">
                          {trade.traderId}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-sm font-semibold shrink-0 ml-3",
                          trade.pnl >= 0 ? "text-good" : "text-bad"
                        )}
                      >
                        {trade.pnl >= 0 ? "+" : ""}
                        {money(trade.pnl)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            ) : null}
          </section>
        )}

        {/* Bottom spacing */}
        <div className="pb-12" />
      </main>
    </div>
  );
}
