interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  trend?: {
    direction: "up" | "down";
    percentage: number;
  };
  className?: string;
}

export default function StatCard({
  icon,
  label,
  value,
  trend,
  className = "",
}: StatCardProps) {
  return (
    <div className={`glass-card rounded-2xl p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <span className="material-symbols-outlined text-primary text-2xl">
          {icon}
        </span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-bold ${
              trend.direction === "up" ? "text-green-400" : "text-error"
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {trend.direction === "up" ? "arrow_upward" : "arrow_downward"}
            </span>
            {trend.percentage}%
          </span>
        )}
      </div>
      <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1 font-[family-name:var(--font-headline)]">
        {label}
      </p>
      <p className="text-3xl font-bold font-[family-name:var(--font-headline)] text-on-surface">
        {value}
      </p>
    </div>
  );
}
