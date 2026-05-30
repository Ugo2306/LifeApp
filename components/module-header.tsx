import { Search } from "lucide-react";

export function ModuleHeader({
  eyebrow,
  title,
  trailing,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  trailing?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="pt-2 pb-1">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
            {eyebrow}
          </p>
          <h1 className="display text-[2.75rem] sm:text-5xl">
            {title}
            {trailing && (
              <>
                <br />
                <span className="text-muted-foreground/80">{trailing}</span>
              </>
            )}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground pt-1">{subtitle}</p>
          )}
        </div>
        {action ?? (
          <button
            type="button"
            aria-label="Rechercher"
            className="flex-none h-11 w-11 rounded-full glass-warm inline-flex items-center justify-center active:scale-95 transition-transform"
          >
            <Search size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
