"use client";

import { Check } from "lucide-react";
import { usePersistentState } from "@/hooks/use-persistent-state";
import { STORAGE_KEYS } from "@/lib/data/seed";
import {
  CATEGORY_LABEL_FR,
  type IngredientCategory,
} from "@/lib/types/nutrition";
import type { ShoppingList } from "@/lib/logic/shopping-list";
import { cn } from "@/lib/utils";

const CATEGORY_ORDER: IngredientCategory[] = [
  "veg",
  "fruit",
  "protein",
  "carb",
  "dairy",
  "fat",
  "other",
];

export function ShoppingListView({ list }: { list: ShoppingList }) {
  const [checked, setChecked] = usePersistentState<string[]>(
    STORAGE_KEYS.shoppingChecked,
    [],
  );

  function toggle(key: string) {
    setChecked((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  const totalCount = CATEGORY_ORDER.reduce(
    (sum, c) => sum + list[c].length,
    0,
  );

  if (totalCount === 0) {
    return (
      <div className="glass rounded-3xl p-8 text-center text-sm text-muted-foreground">
        Aucun ingrédient à acheter cette semaine.
      </div>
    );
  }

  const checkedCount = checked.length;

  return (
    <>
      <section className="glass rounded-3xl p-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Liste consolidée
          </p>
          <p className="display-sm text-2xl tabular-nums">
            {checkedCount}<span className="text-muted-foreground">/{totalCount}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setChecked([])}
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Tout réinitialiser
        </button>
      </section>

      <div className="space-y-4">
        {CATEGORY_ORDER.map((cat) => {
          const items = list[cat];
          if (items.length === 0) return null;
          return (
            <section key={cat} className="space-y-2">
              <h2 className="text-[11px] uppercase tracking-wider text-muted-foreground/80 px-1">
                {CATEGORY_LABEL_FR[cat]} · {items.length}
              </h2>
              <div className="glass rounded-3xl overflow-hidden divide-y divide-border">
                {items.map((it) => {
                  const key = `${cat}:${it.name}:${it.unit}`;
                  const isChecked = checked.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggle(key)}
                      className="w-full flex items-center gap-3 p-3 active:bg-foreground/5 transition-colors"
                    >
                      <span
                        className={cn(
                          "flex-none h-6 w-6 rounded-md border flex items-center justify-center transition-colors",
                          isChecked
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-border bg-card",
                        )}
                      >
                        {isChecked && <Check size={14} strokeWidth={3} />}
                      </span>
                      <span
                        className={cn(
                          "flex-1 text-left text-sm",
                          isChecked && "line-through text-muted-foreground",
                        )}
                      >
                        {it.name}
                      </span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {formatQty(it.quantity, it.unit)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

function formatQty(q: number, unit: string): string {
  if (unit === "pcs") return `${q}×`;
  if (q >= 1000 && (unit === "g" || unit === "ml")) {
    return `${(q / 1000).toFixed(q % 1000 === 0 ? 0 : 1)} k${unit}`;
  }
  return `${q} ${unit}`;
}
