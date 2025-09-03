
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Users, TableIcon, PieChartIcon } from 'lucide-react';
import { getAllUsersAnalyticsAction } from './actions';
import { AllUsersAnalyticsData } from '@/lib/data';
import { Role } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from 'next/link';
import { RoleComparisonChart, RoleAnalyticsData } from './components/role-comparison-chart';
import { CompletionRateChart } from './components/completion-rate-chart';

type TimeFilter = '7d' | '30d' | '90d';
type ViewMode = 'table' | 'chart';

function AnalyticsTable({ data }: { data: AllUsersAnalyticsData[] }) {
    if (data.length === 0) {
        return <p className="text-center text-muted-foreground py-8">No user analytics to display for this period.</p>;
    }

    const formatRole = (role: string) => {
        if (role === 'hm') return 'HM';
        return role.charAt(0).toUpperCase() + role.slice(1);
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-center">Total Tasks</TableHead>
                        <TableHead className="text-center">Completed</TableHead>
                        <TableHead className="text-center">In Progress</TableHead>
                        <TableHead className="text-center text-destructive">Overdue</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((user) => (
                        <TableRow key={user.userId}>
                            <TableCell className="font-medium">{user.name}</TableCell>
                            <TableCell>{formatRole(user.role)}</TableCell>
                            <TableCell className="text-center">{user.totalTasks}</TableCell>
                            <TableCell className="text-center text-green-600">{user.completed}</TableCell>
                            <TableCell className="text-center text-blue-600">{user.inProgress}</TableCell>
                            <TableCell className="text-center text-destructive">{user.overdue}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/analytics/${user.userId}`}>View Details</Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}


export default function AdminAnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AllUsersAnalyticsData[]>([]);
  const [roleAnalyticsData, setRoleAnalyticsData] = useState<RoleAnalyticsData[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('7d');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      
      try {
        const days = timeFilter === '7d' ? 7 : timeFilter === '30d' ? 30 : 90;
        const res = await getAllUsersAnalyticsAction(days);

        if (res.success) {
          setAnalyticsData(res.data);
          
          // Process data for role comparison chart
          const roleData = res.data.reduce((acc, user) => {
            const roleKey = user.role as keyof typeof acc;
            if (!acc[roleKey]) {
              acc[roleKey] = { role: user.role, completed: 0, inProgress: 0, notStarted: 0 };
            }
            acc[roleKey].completed += user.completed;
            acc[roleKey].inProgress += user.inProgress;
            acc[roleKey].notStarted += user.notStarted;
            return acc;
          }, {} as Record<string, RoleAnalyticsData>);
          
          setRoleAnalyticsData(Object.values(roleData));

        } else {
          setError(res.error ?? 'Failed to load analytics.');
        }
      } catch (e) {
        setError('An unexpected error occurred.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [timeFilter]);


  return (
    <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <BarChart className="h-8 w-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Company Analytics</h1>
                    <p className="text-muted-foreground">Global overview of employee task performance.</p>
                </div>
            </div>
             <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                <Button size="sm" variant={timeFilter === '7d' ? 'default' : 'ghost'} onClick={() => setTimeFilter('7d')} disabled={loading}>Last 7 Days</Button>
                <Button size="sm" variant={timeFilter === '30d' ? 'default' : 'ghost'} onClick={() => setTimeFilter('30d')} disabled={loading}>Last Month</Button>
                <Button size="sm" variant={timeFilter === '90d' ? 'default' : 'ghost'} onClick={() => setTimeFilter('90d')} disabled={loading}>Last 3 Months</Button>
            </div>
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    <span>Company-Wide Performance</span>
                </CardTitle>
                <CardDescription>
                    A summary of task statuses aggregated by role.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 {loading ? (
                    <Skeleton className="h-80 w-full" />
                ) : error ? (
                    <div className="text-center text-destructive p-4 bg-destructive/10 rounded-md">{error}</div>
                ) : (
                    <RoleComparisonChart data={roleAnalyticsData} />
                )}
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        <span>All Employee Performance</span>
                    </CardTitle>
                    <CardDescription>
                        A summary of task metrics for all active users in the selected period.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                    <Button size="sm" variant={viewMode === 'table' ? 'default' : 'ghost'} onClick={() => setViewMode('table')}>
                        <TableIcon className="mr-2 h-4 w-4" />
                        Table
                    </Button>
                    <Button size="sm" variant={viewMode === 'chart' ? 'default' : 'ghost'} onClick={() => setViewMode('chart')}>
                        <PieChartIcon className="mr-2 h-4 w-4" />
                        Chart
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                ) : error ? (
                    <div className="text-center text-destructive p-4 bg-destructive/10 rounded-md">{error}</div>
                ) : (
                    viewMode === 'table' 
                        ? <AnalyticsTable data={analyticsData} /> 
                        : <CompletionRateChart data={analyticsData} />
                )}
            </CardContent>
        </Card>
    </div>
  );
}
