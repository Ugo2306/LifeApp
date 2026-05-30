import {
  LANGUAGE_COLOR,
  LANGUAGE_FLAG,
  type GrammarEntry,
} from "@/lib/types/languages";

export function GrammarCard({ entry }: { entry: GrammarEntry }) {
  const color = LANGUAGE_COLOR[entry.language];

  return (
    <article className="card-cream rounded-[24px] p-4 space-y-2">
      <header className="flex items-start gap-3">
        <span
          className="flex-none h-7 w-7 rounded-full flex items-center justify-center text-sm mt-0.5"
          style={{
            background: `linear-gradient(135deg, ${color}55, ${color}22)`,
            border: `1px solid ${color}40`,
          }}
          aria-label={entry.language}
        >
          {LANGUAGE_FLAG[entry.language]}
        </span>
        <h3 className="text-base font-semibold tracking-tight text-[hsl(var(--card-foreground))] flex-1">
          {entry.title}
        </h3>
      </header>
      <p className="text-sm text-[hsl(var(--card-foreground))]/75 leading-relaxed">
        {entry.summary}
      </p>
      {entry.example && (
        <blockquote
          className="text-xs italic text-[hsl(var(--card-foreground))]/55 border-l-2 pl-2.5 mt-2"
          style={{ borderColor: color }}
        >
          {entry.example}
        </blockquote>
      )}
    </article>
  );
}
