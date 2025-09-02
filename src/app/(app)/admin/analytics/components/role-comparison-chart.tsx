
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
} from 'recharts';
import { UserRole } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export type RoleAnalyticsData = {
  role: UserRole;
  completed: number;
  inProgress: number;
  notStarted: number;
};

export function RoleComparisonChart({ data }: { data: RoleAnalyticsData[] }) {
  
  // Custom formatter to make role names more readable
  const formatRoleName = (role: UserRole) => {
    return role.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };
  
  const chartData = data.map(item => ({
      ...item,
      name: formatRoleName(item.role)
  }));


  if (chartData.length === 0) {
      return (
          <div className="flex h-80 w-full items-center justify-center text-sm text-muted-foreground">
              No performance data available to display.
          </div>
      );
  }

  return (
    <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={60} />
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
  );
}

RoleComparisonChart.Skeleton = function RoleComparisonChartSkeleton() {
    return (
         <Card>
            <CardHeader>
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-[350px] w-full" />
            </CardContent>
        </Card>
    )
}
