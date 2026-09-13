export type CustomTooltipProps = {
  active?: boolean;
  payload?: any[];
  label?: string;
};

export function ChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#161B26] border border-[#232B3E] p-3 rounded-xl shadow-xl font-sans text-white">
        <p className="font-semibold text-xs text-neutral-300 mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-xs text-neutral-400">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="capitalize">{entry.name}:</span>
            <span className="font-mono font-bold text-white">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }

  return null;
}
