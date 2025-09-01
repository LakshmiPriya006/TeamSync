
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Sector
} from 'recharts';
import { AnalyticsData } from '@/lib/data';
import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export type TeamAnalyticsData = AnalyticsData & {
  userId: string;
  name: string;
};

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="hsl(var(--foreground))">{`Completed: ${value}`}</text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="hsl(var(--muted-foreground))">
        {`(Rate: ${(percent * 100).toFixed(2)}%)`}
      </text>
    </g>
  );
};


export function TeamComparisonAnalytics({ data }: { data: TeamAnalyticsData[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  const pieChartData = data.map(member => ({
      name: member.name,
      value: member.completed
  }));
  
  const hasCompletedTasks = pieChartData.some(d => d.value > 0);


  return (
    <div className="grid gap-6 lg:grid-cols-2">
       <div>
            <h4 className="text-base font-semibold mb-2">Completion Volume</h4>
             <p className="text-sm text-muted-foreground mb-4">Total tasks completed by each team member.</p>
            <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                {hasCompletedTasks ? (
                    <PieChart>
                        <Pie
                            activeIndex={activeIndex}
                            activeShape={renderActiveShape}
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="hsl(var(--primary))"
                            dataKey="value"
                            onMouseEnter={onPieEnter}
                        >
                            {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                    </PieChart>
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                        No completed tasks to display.
                    </div>
                )}
                </ResponsiveContainer>
            </div>
       </div>

      <div>
        <h4 className="text-base font-semibold mb-2">Task Status Breakdown</h4>
        <p className="text-sm text-muted-foreground mb-4">Comparison of task statuses across the team.</p>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }}/>
              <YAxis allowDecimals={false} />
              <Tooltip
                 contentStyle={{
                    background: "hsl(var(--background))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                }}
              />
              <Legend wrapperStyle={{fontSize: "12px"}}/>
              <Bar dataKey="completed" stackId="a" fill="hsl(var(--chart-2))" name="Completed" />
              <Bar dataKey="inProgress" stackId="a" fill="hsl(var(--primary))" name="In Progress" />
              <Bar dataKey="notStarted" stackId="a" fill="hsl(var(--muted-foreground))" name="Not Started" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

TeamComparisonAnalytics.Skeleton = function TeamComparisonAnalyticsSkeleton() {
    return (
         <Card>
            <CardHeader>
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent>
                <div className="grid gap-6 lg:grid-cols-2">
                    <Skeleton className="h-[300px] w-full" />
                    <Skeleton className="h-[300px] w-full" />
                </div>
                 <div className="mt-6">
                    <Skeleton className="h-6 w-40 mb-2" />
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        <Skeleton className="h-16" />
                        <Skeleton className="h-16" />
                        <Skeleton className="h-16" />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
