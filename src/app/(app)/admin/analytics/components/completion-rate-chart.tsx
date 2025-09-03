
'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { AllUsersAnalyticsData } from '@/lib/data';

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2.5 shadow-sm">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <p className="text-sm text-muted-foreground">Employee</p>
            <p className="text-sm font-medium text-right">{label}</p>
            <p className="text-sm text-muted-foreground">Completion</p>
            <p className="text-sm font-medium text-right">{`${payload[0].value.toFixed(1)}%`}</p>
        </div>
      </div>
    );
  }
  return null;
};

export function CompletionRateChart({ data }: { data: AllUsersAnalyticsData[] }) {
  
  const chartData = data.map(user => ({
      name: user.name,
      completionRate: user.totalTasks > 0 ? (user.completed / user.totalTasks) * 100 : 0
  })).sort((a,b) => b.completionRate - a.completionRate);


  if (chartData.length === 0) {
      return (
          <div className="flex h-80 w-full items-center justify-center text-sm text-muted-foreground">
              No completion data available to display.
          </div>
      );
  }

  return (
    <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={chartData}
                margin={{
                    top: 20,
                    right: 30,
                    left: 0,
                    bottom: 5,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} interval={0} tick={{ fontSize: 12 }} />
                <YAxis unit="%" />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--muted))" }} />
                <Bar dataKey="completionRate" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                     {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    </div>
  );
}

CompletionRateChart.Skeleton = function CompletionRateChartSkeleton() {
    return (
        <Skeleton className="h-[350px] w-full" />
    )
}
