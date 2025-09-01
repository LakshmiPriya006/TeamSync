
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AnalyticsData as IAnalyticsData } from '@/lib/data';
import { CheckCircle2, ListTodo, LoaderCircle, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export type AnalyticsData = IAnalyticsData;

export function UserAnalytics({ data }: { data: AnalyticsData }) {

  const chartData = [
    { name: 'Tasks', ...data },
  ];

  const totalWithoutOverdue = data.completed + data.inProgress + data.notStarted;

  return (
    <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                    <ListTodo className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{data.totalTasks}</div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Completed</CardTitle>
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{data.completed}</div>
                     <p className="text-xs text-muted-foreground">
                        {totalWithoutOverdue > 0 ? `${Math.round((data.completed / totalWithoutOverdue) * 100)}%` : '0%'} of assigned
                    </p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                    <LoaderCircle className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{data.inProgress}</div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{data.overdue}</div>
                    <p className="text-xs text-muted-foreground">
                       {data.totalTasks > 0 ? `${Math.round((data.overdue / data.totalTasks) * 100)}%` : '0%'} of total tasks
                    </p>
                </CardContent>
            </Card>
        </div>

      <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 10}}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" allowDecimals={false}/>
            <YAxis type="category" dataKey="name" hide />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
            <Legend />
            <Bar dataKey="completed" stackId="a" fill="hsl(var(--chart-2))" name="Completed" />
            <Bar dataKey="inProgress" stackId="a" fill="hsl(var(--primary))" name="In Progress" />
            <Bar dataKey="notStarted" stackId="a" fill="hsl(var(--muted-foreground))" name="Not Started" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

UserAnalytics.Skeleton = function UserAnalyticsSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
            </div>
            <Skeleton className="h-[350px] w-full" />
        </div>
    )
}
