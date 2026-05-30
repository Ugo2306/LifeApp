import {
  LANGUAGE_COLOR,
  LANGUAGE_FLAG,
  type VocabEntry,
} from "@/lib/types/languages";

export function VocabCard({ entry }: { entry: VocabEntry }) {
  const color = LANGUAGE_COLOR[entry.language];

  return (
    <article className="card-cream rounded-[24px] p-4 space-y-2">
      <header className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xl font-semibold tracking-tight text-[hsl(var(--card-foreground))] truncate">
            {entry.word}
          </p>
          <p className="text-sm text-[hsl(var(--card-foreground))]/65 truncate">
            {entry.translation}
          </p>
        </div>
        <span
          className="flex-none h-7 w-7 rounded-full flex items-center justify-center text-sm"
          style={{
            background: `linear-gradient(135deg, ${color}55, ${color}22)`,
            border: `1px solid ${color}40`,
          }}
          aria-label={entry.language}
        >
          {LANGUAGE_FLAG[entry.language]}
        </span>
      </header>
      {entry.example && (
        <blockquote className="text-xs italic text-[hsl(var(--card-foreground))]/55 border-l-2 pl-2.5 mt-2"
          style={{ borderColor: color }}
        >
          {entry.example}
        </blockquote>
      )}
      {entry.tags && entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {entry.tags.map((t) => (
            <span
              key={t}
              className="text-[10px] px-1.5 py-0.5 rounded-md bg-[hsl(var(--cocoa-deep))]/8 text-[hsl(var(--card-foreground))]/65"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
