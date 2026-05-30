"use client";

import {
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Plus,
} from "lucide-react";
import { ModuleHeader } from "@/components/module-header";
import { SubTabs } from "@/components/sub-tabs";
import { AllocationDonut } from "@/components/wealth/allocation-donut";
import { WealthTrend } from "@/components/wealth/wealth-trend";
import { usePersistentState } from "@/hooks/use-persistent-state";
import {
  SEED_ACCOUNTS,
  SEED_GOALS,
  SEED_WEALTH_HISTORY,
  STORAGE_KEYS,
} from "@/lib/data/seed";
import {
  CATEGORY_COLOR,
  CATEGORY_LABEL_FR,
  type Account,
  type WealthGoal,
} from "@/lib/types/wealth";
import { cn } from "@/lib/utils";

type View = "synthesis" | "accounts" | "goals";

export function WealthShell({ view }: { view: View }) {
  const [accounts] = usePersistentState<Account[]>(
    STORAGE_KEYS.accounts,
    SEED_ACCOUNTS,
  );
  const [goals] = usePersistentState<WealthGoal[]>(
    STORAGE_KEYS.goals,
    SEED_GOALS,
  );

  const total = accounts.reduce((s, a) => s + a.value, 0);
  const lastMonth = SEED_WEALTH_HISTORY[SEED_WEALTH_HISTORY.length - 2]?.total ?? total;
  const deltaPct = lastMonth === 0 ? 0 : ((total - lastMonth) / lastMonth) * 100;

  const ytdAvg =
    accounts.length > 0
      ? accounts.reduce((s, a) => s + (a.ytd ?? 0) * a.value, 0) / total
      : 0;

  const tabs = [
    { value: "synthesis", label: "Synthèse", href: "/wealth" },
    { value: "accounts", label: "Comptes", href: "/wealth/accounts" },
    { value: "goals", label: "Objectifs", href: "/wealth/goals" },
  ];

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader eyebrow="Net worth" title="Patrimoine." />

      <SubTabs tabs={tabs} active={view} />

      {view === "synthesis" && (
        <>
          <HeroNetWorth total={total} delta={deltaPct} ytd={ytdAvg} />
          <section className="card-cream rounded-[28px] p-5 space-y-3">
            <h2 className="text-base font-semibold tracking-tight">
              Allocation
            </h2>
            <AllocationDonut accounts={accounts} />
          </section>
          <section className="card-cream rounded-[28px] p-5 space-y-3">
            <h2 className="text-base font-semibold tracking-tight">
              Évolution · 24 mois
            </h2>
            <WealthTrend snapshots={SEED_WEALTH_HISTORY} />
          </section>
          <TopAccounts accounts={accounts.slice(0, 5)} />
        </>
      )}

      {view === "accounts" && <AccountsList accounts={accounts} />}

      {view === "goals" && <GoalsList goals={goals} />}
    </main>
  );
}

function HeroNetWorth({
  total,
  delta,
  ytd,
}: {
  total: number;
  delta: number;
  ytd: number;
}) {
  const TrendIcon = delta >= 0 ? TrendingUp : TrendingDown;
  return (
    <section className="card-cream rounded-[28px] p-5 space-y-4">
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] uppercase tracking-wider text-[hsl(var(--card-foreground))]/55">
          Mon patrimoine
        </p>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium tabular-nums",
            delta >= 0 ? "text-[hsl(var(--success))]" : "text-destructive",
          )}
        >
          <TrendIcon size={12} />
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(2)}%
        </span>
      </div>
      <p className="display text-5xl tabular-nums">{formatEUR(total)}</p>
      <div className="flex items-center gap-2 pt-1 text-xs">
        <span className="px-2 py-0.5 rounded-full bg-[hsl(var(--cocoa-deep))]/8 text-[hsl(var(--card-foreground))]/65 tabular-nums">
          YTD {ytd >= 0 ? "+" : ""}
          {ytd.toFixed(1)}%
        </span>
        <span className="text-[hsl(var(--card-foreground))]/55">
          vs mois dernier
        </span>
      </div>
    </section>
  );
}

function TopAccounts({ accounts }: { accounts: Account[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium text-muted-foreground px-1 flex items-center justify-between">
        <span>Top comptes</span>
        <a href="/wealth/accounts" className="text-xs underline-offset-4">
          Tout voir →
        </a>
      </h2>
      <div className="card-cream rounded-[28px] divide-y divide-[hsl(var(--cocoa-deep))]/8 overflow-hidden">
        {accounts.map((a) => (
          <AccountRow key={a.id} account={a} />
        ))}
      </div>
    </section>
  );
}

function AccountsList({ accounts }: { accounts: Account[] }) {
  const grouped = new Map<string, Account[]>();
  for (const a of accounts) {
    if (!grouped.has(a.category)) grouped.set(a.category, []);
    grouped.get(a.category)!.push(a);
  }

  return (
    <>
      <div className="space-y-4">
        {Array.from(grouped.entries()).map(([cat, list]) => {
          const subtotal = list.reduce((s, a) => s + a.value, 0);
          return (
            <section key={cat} className="space-y-2">
              <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        CATEGORY_COLOR[
                          cat as keyof typeof CATEGORY_COLOR
                        ],
                    }}
                  />
                  {CATEGORY_LABEL_FR[cat as keyof typeof CATEGORY_LABEL_FR]}
                </span>
                <span className="tabular-nums">{formatEUR(subtotal)}</span>
              </h2>
              <div className="card-cream rounded-[28px] divide-y divide-[hsl(var(--cocoa-deep))]/8 overflow-hidden">
                {list.map((a) => (
                  <AccountRow key={a.id} account={a} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <button
        type="button"
        className="fixed right-4 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center active:scale-95 transition-transform"
        style={{
          bottom: "calc(var(--safe-bottom) + 96px)",
          boxShadow: "0 12px 32px hsl(45 80% 30% / 0.45)",
        }}
        aria-label="Ajouter un compte"
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
    </>
  );
}

function AccountRow({ account }: { account: Account }) {
  return (
    <div className="flex items-center gap-3 p-4">
      <div
        className="flex-none h-11 w-11 rounded-2xl flex items-center justify-center text-xl"
        style={{
          background: `linear-gradient(135deg, ${account.color}38, ${account.color}14)`,
          boxShadow: `inset 0 1px 0 ${account.color}33`,
        }}
      >
        <span aria-hidden>{account.emoji}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate text-[hsl(var(--card-foreground))]">
          {account.name}
        </p>
        <p className="text-xs text-[hsl(var(--card-foreground))]/55 truncate">
          {account.institution ?? CATEGORY_LABEL_FR[account.category]}
          {account.ytd !== undefined && (
            <>
              <span className="mx-1">·</span>
              <span
                className={cn(
                  "tabular-nums",
                  account.ytd >= 0
                    ? "text-[hsl(var(--success))]"
                    : "text-destructive",
                )}
              >
                {account.ytd >= 0 ? "+" : ""}
                {account.ytd.toFixed(1)}%
              </span>
            </>
          )}
        </p>
      </div>
      <div className="text-right">
        <p className="font-semibold tabular-nums text-[hsl(var(--card-foreground))]">
          {formatEUR(account.value)}
        </p>
      </div>
    </div>
  );
}

function GoalsList({ goals }: { goals: WealthGoal[] }) {
  return (
    <div className="space-y-3">
      {goals.map((g) => {
        const pct = g.target === 0 ? 0 : Math.min(100, (g.current / g.target) * 100);
        return (
          <section
            key={g.id}
            className="card-cream rounded-[28px] p-5 space-y-3"
          >
            <header className="flex items-center gap-3">
              <div
                className="flex-none h-11 w-11 rounded-2xl flex items-center justify-center text-xl"
                style={{
                  background: `linear-gradient(135deg, ${g.color}38, ${g.color}14)`,
                  boxShadow: `inset 0 1px 0 ${g.color}33`,
                }}
              >
                <span aria-hidden>{g.emoji}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate text-[hsl(var(--card-foreground))]">
                  {g.name}
                </p>
                {g.deadline && (
                  <p className="text-xs text-[hsl(var(--card-foreground))]/55">
                    Échéance :{" "}
                    {new Date(g.deadline).toLocaleDateString("fr-FR", {
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}
              </div>
              <ChevronRight
                size={16}
                className="flex-none text-[hsl(var(--card-foreground))]/40"
              />
            </header>
            <div className="space-y-1.5">
              <div className="relative h-2.5 rounded-full bg-[hsl(var(--cocoa-deep))]/8 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: g.color,
                  }}
                />
              </div>
              <div className="flex items-baseline justify-between text-xs tabular-nums text-[hsl(var(--card-foreground))]/65">
                <span>
                  {formatEUR(g.current)}{" "}
                  <span className="opacity-60">/ {formatEUR(g.target)}</span>
                </span>
                <span className="font-medium">{Math.round(pct)}%</span>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function formatEUR(n: number): string {
  return n.toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
}
