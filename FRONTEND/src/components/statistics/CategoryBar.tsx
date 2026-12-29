export function CategoryBar({
  name,
  count,
  max,
  color,
}: {
  name: string;
  count: number;
  max: number;
  color?: string;
}) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-sm text-gray-600 truncate text-right">{name}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className="h-3 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color || "#6366f1" }}
        />
      </div>
      <span className="w-6 text-sm font-medium text-gray-700 text-right">{count}</span>
    </div>
  );
}
