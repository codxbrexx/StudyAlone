import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartTooltip } from './ChartTooltip';

interface CategoryData {
  name: string;
  value: number;
  [key: string]: any;
}

interface CategoryDistributionChartProps {
  data: CategoryData[];
  colors: string[];
}

export function CategoryDistributionChart({ data, colors }: CategoryDistributionChartProps) {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const DEFAULT_COLORS = ['#39D353', '#26A641', '#10b981', '#64748B', '#475569'];

  return (
    <motion.div variants={item} className="h-full font-sans text-white">
      <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-6 shadow-sm h-full flex flex-col justify-between space-y-4">
        <div className="border-b border-[#1E2430] pb-3">
          <h3 className="text-base font-bold text-white">Category Breakdown</h3>
          <p className="text-xs text-neutral-400 font-medium">Distribution of tagged focus time</p>
        </div>

        <div className="h-full flex items-center justify-center pb-4">
          {data.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[230px] text-neutral-400">
              <div className="p-3 rounded-xl bg-[#161B26] border border-[#232B3E] mb-2 text-neutral-300">
                <Target className="h-6 w-6" />
              </div>
              <p className="font-semibold text-xs text-neutral-200">No Category Data Yet</p>
              <p className="text-[11px] text-neutral-400 font-medium">Start tagged sessions to view breakdown</p>
            </div>
          ) : (
            <div className="h-[230px] w-full min-w-0 relative">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="#0B0E14"
                    strokeWidth={2}
                  >
                    {data.map((_entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={DEFAULT_COLORS[index % DEFAULT_COLORS.length] || colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <span className="text-2xl font-bold font-mono text-white">{data.length}</span>
                  <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Categories</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
