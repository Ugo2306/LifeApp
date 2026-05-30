"use client";

import { useState } from "react";
import { ExternalLink, Plus } from "lucide-react";
import { ModuleHeader } from "@/components/module-header";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { SEED_REFERENCES, STORAGE_KEYS } from "@/lib/data/seed";
import {
  CATEGORY_COLOR,
  CATEGORY_EMOJI,
  CATEGORY_LABEL_FR,
  type Reference,
  type ReferenceCategory,
} from "@/lib/types/references";
import { cn } from "@/lib/utils";

export function ReferencesShell() {
  const [references] = usePersistentState<Reference[]>(
    STORAGE_KEYS.references,
    SEED_REFERENCES,
  );

  const [filter, setFilter] = useState<ReferenceCategory | "all">("all");

  const categories: (ReferenceCategory | "all")[] = [
    "all",
    "travel",
    "tattoo",
    "outfit",
    "food",
    "activity",
  ];

  const filtered =
    filter === "all" ? references : references.filter((r) => r.category === filter);

  const countByCat = new Map<ReferenceCategory, number>();
  for (const r of references) {
    countByCat.set(r.category, (countByCat.get(r.category) ?? 0) + 1);
  }

  return (
    <main className="px-4 pt-3 pb-6 space-y-5">
      <ModuleHeader
        eyebrow={`${references.length} inspirations`}
        title="References."
      />

      <div className="overflow-x-auto no-scrollbar -mx-4 px-4">
        <div className="flex gap-2 min-w-max pb-1">
          {categories.map((c) => {
            const isActive = filter === c;
            const count = c === "all" ? references.length : countByCat.get(c) ?? 0;
            const label = c === "all" ? "Tout" : CATEGORY_LABEL_FR[c];
            const emoji = c === "all" ? "✨" : CATEGORY_EMOJI[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => setFilter(c)}
                className={cn(
                  "h-10 px-3.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-all active:scale-95",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "card-translucent text-foreground/80",
                )}
              >
                <span aria-hidden>{emoji}</span>
                {label}
                <span
                  className={cn(
                    "text-[10px] tabular-nums rounded-full px-1.5 py-0.5",
                    isActive
                      ? "bg-[hsl(var(--cocoa-deep))]/15"
                      : "bg-foreground/8",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-translucent rounded-[28px] p-6 text-center text-sm text-muted-foreground">
          Aucune référence dans cette catégorie.
        </div>
      ) : (
        <Masonry items={filtered} />
      )}

      <button
        type="button"
        className="fixed right-4 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center active:scale-95 transition-transform"
        style={{
          bottom: "calc(var(--safe-bottom) + 96px)",
          boxShadow: "0 12px 32px hsl(45 80% 30% / 0.45)",
        }}
        aria-label="Ajouter une référence"
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>
    </main>
  );
}

function Masonry({ items }: { items: Reference[] }) {
  // Distribute alternately into two columns for Pinterest feel.
  const left: Reference[] = [];
  const right: Reference[] = [];
  items.forEach((r, i) => (i % 2 === 0 ? left.push(r) : right.push(r)));

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-3">
        {left.map((r, i) => (
          <ReferenceCard key={r.id} reference={r} index={i} />
        ))}
      </div>
      <div className="space-y-3">
        {right.map((r, i) => (
          <ReferenceCard key={r.id} reference={r} index={i + 1} />
        ))}
      </div>
    </div>
  );
}

function ReferenceCard({
  reference,
  index,
}: {
  reference: Reference;
  index: number;
}) {
  const heights = [180, 220, 200, 260, 190, 230];
  const h = heights[index % heights.length];
  const catColor = CATEGORY_COLOR[reference.category];

  const bg = `
    radial-gradient(ellipse 70% 50% at 30% 25%, ${reference.color}55 0%, transparent 60%),
    radial-gradient(ellipse 80% 60% at 70% 80%, ${catColor}66 0%, transparent 60%),
    linear-gradient(180deg, ${reference.color}38 0%, ${catColor}55 100%)
  `;

  return (
    <article
      className="relative rounded-[24px] overflow-hidden flex flex-col justify-between p-3.5 text-white"
      style={{
        background: bg,
        height: `${h}px`,
        boxShadow:
          "0 1px 0 hsl(0 0% 100% / 0.08) inset, 0 12px 28px hsl(22 30% 0% / 0.3)",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded-full">
          {CATEGORY_LABEL_FR[reference.category]}
        </span>
        {reference.url && (
          <a
            href={reference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="h-7 w-7 rounded-full bg-black/30 backdrop-blur-sm inline-flex items-center justify-center"
            aria-label="Lien"
          >
            <ExternalLink size={12} />
          </a>
        )}
      </div>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="text-6xl opacity-90 drop-shadow-md" aria-hidden>
          {reference.emoji}
        </span>
      </div>
      <div className="relative space-y-0.5">
        <p className="text-sm font-semibold leading-tight drop-shadow-md">
          {reference.title}
        </p>
        {reference.notes && (
          <p className="text-[11px] opacity-85 leading-snug line-clamp-2 drop-shadow-sm">
            {reference.notes}
          </p>
        )}
      </div>
    </article>
  );
}
