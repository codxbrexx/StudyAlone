import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartTooltip } from './ChartTooltip';

interface HeatmapData {
  day: string;
  count: number;
  fullDate: string;
}

interface WeeklyIntensityChartProps {
  data: HeatmapData[];
}

export function WeeklyIntensityChart({ data }: WeeklyIntensityChartProps) {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={item} className="h-full font-sans text-white">
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-sm h-full flex flex-col justify-between space-y-4">
        <div className="border-b border-[#343435] pb-3">
          <h3 className="text-base font-bold text-white">Weekly Focus Intensity</h3>
          <p className="text-xs text-neutral-400 font-medium">Completed session volume per day</p>
        </div>

        <div className="h-[250px] w-full min-w-0 pt-2">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={data} barSize={32}>
              <defs>
                <linearGradient id="intensityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#39D353" stopOpacity={1} />
                  <stop offset="100%" stopColor="#0E4429" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#343435"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                dy={10}
              />
              <Tooltip cursor={{ fill: '#282829' }} content={<ChartTooltip />} />
              <Bar
                dataKey="count"
                radius={[6, 6, 6, 6]}
                fill="url(#intensityGradient)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
