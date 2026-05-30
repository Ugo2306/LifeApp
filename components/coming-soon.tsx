type Variant = "primary" | "blue" | "amber" | "violet" | "neutral";

export function ComingSoon({
  title,
}: {
  title: string;
  variant?: Variant;
}) {
  return (
    <main
      className="relative min-h-dvh flex flex-col items-center justify-center px-6 text-center"
      style={{
        paddingTop: "var(--safe-top)",
        paddingBottom: "calc(var(--safe-bottom) + 96px)",
      }}
    >
      <div className="space-y-3">
        <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
          Bientôt
        </p>
        <h1 className="display text-5xl">{title}</h1>
        <p className="text-muted-foreground max-w-xs mx-auto pt-2">
          On s&apos;occupe d&apos;abord du reste.
        </p>
      </div>
    </main>
  );
}
