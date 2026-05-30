"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ModuleHeader } from "@/components/module-header";
import { SubTabs } from "@/components/sub-tabs";
import { VocabCard } from "@/components/languages/vocab-card";
import { GrammarCard } from "@/components/languages/grammar-card";
import { usePersistentState } from "@/hooks/use-persistent-state";
import {
  SEED_GRAMMAR,
  SEED_VOCAB,
  STORAGE_KEYS,
} from "@/lib/data/seed";
import {
  LANGUAGE_COLOR,
  LANGUAGE_FLAG,
  LANGUAGE_LABEL,
  type GrammarEntry,
  type LanguageCode,
  type VocabEntry,
} from "@/lib/types/languages";
import { cn } from "@/lib/utils";

type View = "vocab" | "grammar";

export function LanguagesShell({ view }: { view: View }) {
  const [vocab] = usePersistentState<VocabEntry[]>(
    STORAGE_KEYS.vocab,
    SEED_VOCAB,
  );
  const [grammar] = usePersistentState<GrammarEntry[]>(
    STORAGE_KEYS.grammar,
    SEED_GRAMMAR,
  );

  const [langFilter, setLangFilter] = useState<LanguageCode | "all">("all");

  const tabs = [
    { value: "vocab", label: "Vocabulaire", href: "/languages" },
    { value: "grammar", label: "Grammaire", href: "/languages/grammar" },
  ];

  const filteredVocab =
    langFilter === "all" ? vocab : vocab.filter((v) => v.language === langFilter);
  const filteredGrammar =
    langFilter === "all"
      ? grammar
      : grammar.filter((g) => g.language === langFilter);

  const groupedVocab = groupByDate(filteredVocab);
  const groupedGrammar = groupByDate(filteredGrammar);

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader
        eyebrow={`${vocab.length} mots · ${grammar.length} règles`}
        title="Langues."
      />

      <SubTabs tabs={tabs} active={view} />

      <div className="flex gap-2">
        <LangChip
          label="Tout"
          flag="🌍"
          active={langFilter === "all"}
          onClick={() => setLangFilter("all")}
        />
        {(["en", "es"] as LanguageCode[]).map((l) => (
          <LangChip
            key={l}
            label={LANGUAGE_LABEL[l]}
            flag={LANGUAGE_FLAG[l]}
            color={LANGUAGE_COLOR[l]}
            active={langFilter === l}
            onClick={() => setLangFilter(l)}
          />
        ))}
      </div>

      {view === "vocab" ? (
        <VocabGroups groups={groupedVocab} />
      ) : (
        <GrammarGroups groups={groupedGrammar} />
      )}

      <button
        type="button"
        className="fixed right-4 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center active:scale-95 transition-transform"
        style={{
          bottom: "calc(var(--safe-bottom) + 96px)",
          boxShadow: "0 12px 32px hsl(45 80% 30% / 0.45)",
        }}
        aria-label={view === "vocab" ? "Ajouter un mot" : "Ajouter une règle"}
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
    </main>
  );
}

function LangChip({
  label,
  flag,
  color,
  active,
  onClick,
}: {
  label: string;
  flag: string;
  color?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-10 px-4 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-all active:scale-95",
        active
          ? "bg-primary text-primary-foreground"
          : "card-translucent text-foreground/80 hover:text-foreground",
      )}
      style={
        active && color
          ? {
              backgroundColor: color,
              color: "white",
            }
          : undefined
      }
    >
      <span aria-hidden>{flag}</span>
      {label}
    </button>
  );
}

type DateGroup<T> = { date: string; items: T[] };

function groupByDate<T extends { dateLearned: string }>(
  items: T[],
): DateGroup<T>[] {
  const map = new Map<string, T[]>();
  for (const it of items) {
    if (!map.has(it.dateLearned)) map.set(it.dateLearned, []);
    map.get(it.dateLearned)!.push(it);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => ({ date, items }));
}

function VocabGroups({ groups }: { groups: DateGroup<VocabEntry>[] }) {
  if (groups.length === 0) {
    return (
      <div className="card-translucent rounded-[28px] p-6 text-center text-sm text-muted-foreground">
        Aucun mot enregistré.
      </div>
    );
  }
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <section key={g.date} className="space-y-2.5">
          <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1">
            {formatDateHeader(g.date)} · {g.items.length}
          </h2>
          <div className="space-y-2.5">
            {g.items.map((v) => (
              <VocabCard key={v.id} entry={v} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function GrammarGroups({ groups }: { groups: DateGroup<GrammarEntry>[] }) {
  if (groups.length === 0) {
    return (
      <div className="card-translucent rounded-[28px] p-6 text-center text-sm text-muted-foreground">
        Aucune règle enregistrée.
      </div>
    );
  }
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <section key={g.date} className="space-y-2.5">
          <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1">
            {formatDateHeader(g.date)} · {g.items.length}
          </h2>
          <div className="space-y-2.5">
            {g.items.map((e) => (
              <GrammarCard key={e.id} entry={e} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function formatDateHeader(iso: string): string {
  const today = new Date();
  const d = new Date(iso);
  const diffDays = Math.round(
    (today.setHours(0, 0, 0, 0) - d.setHours(0, 0, 0, 0)) /
      (1000 * 60 * 60 * 24),
  );
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
