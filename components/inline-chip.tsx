import { cn } from "@/lib/utils";

type Variant = "primary" | "blue" | "amber" | "violet" | "neutral";

const TINTS: Record<Variant, string> = {
  primary: "linear-gradient(135deg, hsl(142 70% 55%) 0%, hsl(142 60% 35%) 100%)",
  blue: "linear-gradient(135deg, hsl(220 80% 65%) 0%, hsl(220 60% 40%) 100%)",
  amber: "linear-gradient(135deg, hsl(34 90% 65%) 0%, hsl(20 80% 45%) 100%)",
  violet: "linear-gradient(135deg, hsl(270 70% 65%) 0%, hsl(280 60% 40%) 100%)",
  neutral: "linear-gradient(135deg, hsl(0 0% 90%) 0%, hsl(0 0% 60%) 100%)",
};

export function InlineChip({
  children,
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center align-middle rounded-[0.22em] text-[0.55em] text-white",
        className,
      )}
      style={{
        width: "0.95em",
        height: "0.95em",
        background: TINTS[variant],
        boxShadow:
          "0 1px 0 hsl(0 0% 100% / 0.35) inset, 0 6px 16px hsl(0 0% 0% / 0.2)",
        margin: "0 0.05em",
        transform: "translateY(-0.04em)",
      }}
      aria-hidden
    >
      {children}
    </span>
  );
}
