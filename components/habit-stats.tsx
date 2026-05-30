import { Flame, Trophy, BarChart3 } from "lucide-react";

export function HabitStats({
  current,
  best,
  rate7,
  rate30,
  rate90,
}: {
  current: number;
  best: number;
  rate7: number;
  rate30: number;
  rate90: number;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={<Flame size={18} />} label="Streak actuel" value={`${current}j`} />
        <StatCard icon={<Trophy size={18} />} label="Meilleur streak" value={`${best}j`} />
      </div>
      <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <BarChart3 size={18} />
          Taux de complétion
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <RateCell label="7j" value={rate7} />
          <RateCell label="30j" value={rate30} />
          <RateCell label="90j" value={rate90} />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function RateCell({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xl font-semibold tabular-nums">{value}%</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
