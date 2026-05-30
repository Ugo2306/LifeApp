import { cn } from "@/lib/utils";

type Variant = "primary" | "blue" | "amber" | "violet" | "neutral";

const TINTS: Record<Variant, { hue: number; sat: number }> = {
  primary: { hue: 142, sat: 70 },
  blue: { hue: 220, sat: 70 },
  amber: { hue: 34, sat: 80 },
  violet: { hue: 270, sat: 60 },
  neutral: { hue: 0, sat: 0 },
};

export function HeroOrb({
  size = 200,
  variant = "primary",
  emoji,
  className,
  position = "right",
}: {
  size?: number;
  variant?: Variant;
  emoji?: string;
  className?: string;
  position?: "right" | "center" | "left";
}) {
  const tint = TINTS[variant];

  const positionClasses =
    position === "center"
      ? "left-1/2 -translate-x-1/2"
      : position === "left"
        ? "left-0 -translate-x-1/4"
        : "right-0 translate-x-1/4";

  return (
    <div
      aria-hidden
      className={cn(
        "absolute z-0 pointer-events-none animate-orb-float",
        positionClasses,
        className,
      )}
      style={{
        width: size,
        height: size,
        top: -size * 0.2,
      }}
    >
      <div
        className="hero-orb h-full w-full"
        style={{
          background: `
            radial-gradient(ellipse 60% 50% at 35% 30%, hsl(0 0% 100% / 0.45) 0%, transparent 55%),
            radial-gradient(ellipse 70% 60% at 70% 75%, hsl(${tint.hue} ${tint.sat}% 28% / 0.55) 0%, transparent 60%),
            radial-gradient(circle at 50% 50%, hsl(${tint.hue} ${tint.sat}% 18%) 0%, hsl(0 0% 6%) 80%)
          `,
          boxShadow: `
            inset -8px -16px 40px hsl(0 0% 0% / 0.6),
            inset 8px 12px 30px hsl(0 0% 100% / 0.16),
            0 30px 60px hsl(${tint.hue} ${tint.sat}% 30% / 0.4),
            0 60px 120px hsl(0 0% 0% / 0.5)
          `,
        }}
      />
      {emoji && (
        <span
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontSize: size * 0.34 }}
          aria-hidden
        >
          {emoji}
        </span>
      )}
    </div>
  );
}
