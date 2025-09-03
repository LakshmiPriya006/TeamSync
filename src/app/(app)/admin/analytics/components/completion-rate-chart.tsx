
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { AllUsersAnalyticsData } from '@/lib/data';

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-lg border bg-background p-2.5 shadow-sm">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <p className="text-sm text-muted-foreground">Employee</p>
            <p className="text-sm font-medium text-right">{data.name}</p>
            <p className="text-sm text-muted-foreground">Completion</p>
            <p className="text-sm font-medium text-right">{`${data.value.toFixed(1)}%`}</p>
        </div>
      </div>
    );
  }
  return null;
};


export function CompletionRateChart({ data }: { data: AllUsersAnalyticsData[] }) {
  
  const chartData = data.map(user => ({
      name: user.name,
      value: user.totalTasks > 0 ? (user.completed / user.totalTasks) * 100 : 0
  })).filter(user => user.value > 0);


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
        <PieChart>
            <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "hsl(var(--muted))" }}
            />
            <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={120}
                fill="hsl(var(--primary))"
                labelLine={false}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                    return percent > 0.05 ? (
                         <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                            {`${(percent * 100).toFixed(0)}%`}
                        </text>
                    ) : null;
                }}
            >
             {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
            </Pie>
            <Legend iconSize={12} wrapperStyle={{fontSize: "12px", paddingTop: "20px"}}/>
        </PieChart>
        </ResponsiveContainer>
    </div>
  );
}

CompletionRateChart.Skeleton = function CompletionRateChartSkeleton() {
    return (
        <Skeleton className="h-[350px] w-full" />
    )
}
