

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { getUser } from '@/lib/data';
import { AppUser } from '@/types';
import { getAnalyticsAction, getTeamAnalyticsAction } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, User as UserIcon, ArrowLeft, ListChecks } from 'lucide-react';
import { UserAnalytics, AnalyticsData } from './components/user-analytics';
import { TeamComparisonAnalytics, TeamAnalyticsData } from './components/team-comparison-analytics';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type TimeFilter = '7d' | '30d' | '90d';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.charAt(0).toUpperCase() + role.slice(1);
}

function AnalyticsSkeleton() {
    return (
        <div className="space-y-6">
             <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-8 w-8" />
                    <div>
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64 mt-2" />
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                </div>
            </div>
            <UserAnalytics.Skeleton />
            <TeamComparisonAnalytics.Skeleton />
        </div>
    )
}

export default function AnalyticsPage() {
  const { userId } = useParams();
  const router = useRouter();
  const { appUser: currentUser, isManager, isAdmin } = useAuth();
  const [viewingUser, setViewingUser] = useState<AppUser | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [teamAnalyticsData, setTeamAnalyticsData] = useState<TeamAnalyticsData[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('7d');
  const [loading, setLoading] = useState(true);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [team, setTeam] = useState<AppUser[]>([]);

  const isViewingSelf = currentUser?.uid === userId;

  useEffect(() => {
    async function loadInitialData() {
      if (!userId || !currentUser) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const targetUser = await getUser(userId as string);
        if (!targetUser) {
            setError("User not found.");
            setLoading(false);
            return;
        }
        setViewingUser(targetUser);

        const days = timeFilter === '7d' ? 7 : timeFilter === '30d' ? 30 : 90;

        const analyticsRes = await getAnalyticsAction(userId as string, days);
        if (analyticsRes.success) {
            setAnalyticsData(analyticsRes.data);
        } else {
            setError(analyticsRes.error ?? 'Failed to load analytics.');
        }

        if (isManager && isViewingSelf) {
            const teamRes = await getTeamAnalyticsAction(currentUser.uid, days);
            if(teamRes.success) {
                setTeamAnalyticsData(teamRes.data);
                setTeam(teamRes.teamMembers);
            } else {
                 setError(teamRes.error ?? 'Failed to load team analytics.');
            }
        }
      } catch (e) {
        setError('An unexpected error occurred.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [userId, currentUser, isManager, isViewingSelf]);


  const handleFilterChange = async (newFilter: TimeFilter) => {
    if (!userId || !currentUser) return;
    setTimeFilter(newFilter);
    setLoadingFilter(true);
    setError(null);

    try {
        const days = newFilter === '7d' ? 7 : newFilter === '30d' ? 30 : 90;

        const analyticsRes = await getAnalyticsAction(userId as string, days);
        if (analyticsRes.success) {
            setAnalyticsData(analyticsRes.data);
        } else {
            setError(analyticsRes.error ?? 'Failed to load analytics.');
        }

        if (isManager && isViewingSelf) {
            const teamRes = await getTeamAnalyticsAction(currentUser.uid, days);
            if(teamRes.success) {
                setTeamAnalyticsData(teamRes.data);
            } else {
                 setError(teamRes.error ?? 'Failed to load team analytics.');
            }
        }
    } catch (e) {
        setError('An unexpected error occurred.');
        console.error(e);
    } finally {
        setLoadingFilter(false);
    }
  }

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  if (error && !loadingFilter) {
    return <div className="text-center text-destructive">{error}</div>;
  }
  
  if (!viewingUser) {
      return null;
  }

  const canViewPage = isViewingSelf || (isManager && viewingUser.managerId === currentUser?.uid) || currentUser?.role === 'admin';
  if (!canViewPage) {
     return <div className="text-center text-destructive">You do not have permission to view this page.</div>;
  }

  return (
    <div className="space-y-4">
        {!isViewingSelf && (
            <Button variant="outline" size="sm" className="w-fit" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>
        )}
        <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <LineChart className="h-8 w-8 text-primary" />
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {isViewingSelf ? "My Analytics" : `${viewingUser.name}'s Analytics`}
                        </h1>
                        <p className="text-muted-foreground">Performance insights and task overview.</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
                    <Button size="sm" variant={timeFilter === '7d' ? 'default' : 'ghost'} onClick={() => handleFilterChange('7d')} disabled={loadingFilter}>Last 7 Days</Button>
                    <Button size="sm" variant={timeFilter === '30d' ? 'default' : 'ghost'} onClick={() => handleFilterChange('30d')} disabled={loadingFilter}>Last Month</Button>
                    <Button size="sm" variant={timeFilter === '90d' ? 'default' : 'ghost'} onClick={() => handleFilterChange('90d')} disabled={loadingFilter}>Last 3 Months</Button>
                </div>
            </div>
            
            {error && loadingFilter && <div className="text-center text-destructive p-4 bg-destructive/10 rounded-md">{error}</div>}

            <Card>
                <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <UserIcon className="h-5 w-5" />
                            <span>Individual Performance</span>
                        </CardTitle>
                        <CardDescription className="mt-1">
                            A summary of tasks for {isViewingSelf ? 'you' : viewingUser.name} for the selected period.
                        </CardDescription>
                    </div>
                    {isAdmin && !isViewingSelf && (
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/tasks/${userId}`}>
                                <ListChecks className="mr-2 h-4 w-4"/>
                                View All Tasks
                            </Link>
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    {loadingFilter ? <UserAnalytics.Skeleton /> : (
                        analyticsData ? <UserAnalytics data={analyticsData} /> : <p>No analytics data available.</p>
                    )}
                </CardContent>
            </Card>
            
            {isManager && isViewingSelf && (
                <Card>
                    <CardHeader>
                        <CardTitle>Team Comparison</CardTitle>
                        <CardDescription>Compare task performance across your direct reports.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {loadingFilter ? <TeamComparisonAnalytics.Skeleton /> : (
                        teamAnalyticsData.length > 0 ? (
                            <>
                                <TeamComparisonAnalytics data={teamAnalyticsData} />
                                <div>
                                    <h4 className="font-semibold mb-2">View Individual Analytics</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                        {team.map(member => (
                                            <Link key={member.uid} href={`/analytics/${member.uid}`}>
                                                <div className="flex items-center gap-3 p-3 rounded-md hover:bg-accent transition-colors border">
                                                    <Avatar>
                                                        <AvatarImage src={member.photoURL ?? ''} />
                                                        <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium text-sm">{member.name}</p>
                                                        <p className="text-xs text-muted-foreground">{formatRole(member.role)}</p>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : <p>No team data available to compare.</p>
                        )}
                    
                    </CardContent>
                </Card>
            )}
        </div>
    </div>
  );
}
