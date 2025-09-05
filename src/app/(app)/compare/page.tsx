

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { getComparisonDataAction } from './actions';
import { SerializableAppUser } from '@/types';
import { AnalyticsData } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Award, BarChart, Briefcase, GitMerge, Users } from 'lucide-react';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';

type ComparisonData = {
    user: SerializableAppUser;
    analytics: AnalyticsData;
}

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (!role) return '';
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function ComparisonCard({ user }: { user: SerializableAppUser }) {
    return (
        <Card className="flex flex-col h-full overflow-hidden">
            <CardHeader className="items-center text-center bg-muted/50 pb-6">
                <Avatar className="w-20 h-20 mb-4 border-4 border-background ring-2 ring-primary">
                    <AvatarImage src={user.photoURL ?? ''} alt={user.name} />
                    <AvatarFallback className="text-3xl">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{formatRole(user.role)}</p>
                 {user.managerName && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
                        <GitMerge className="h-3 w-3" />
                        <span>Reports to <span className="font-medium text-foreground">{user.managerName}</span></span>
                    </div>
                )}
            </CardHeader>
            <CardContent className="flex-1 space-y-6 p-6">
                <div className="space-y-3">
                    <h4 className="font-semibold text-sm flex items-center gap-2 text-muted-foreground">
                        <Award className="h-4 w-4 text-primary" />
                        Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {user.skills && user.skills.length > 0 ? (
                            user.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)
                        ) : (
                            <p className="text-xs text-muted-foreground">No skills listed.</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

function PerformanceComparisonChart({ data }: { data: ComparisonData[] }) {
    const chartData = data.map(d => ({
        name: d.user.name.split(' ')[0], // Use first name for brevity
        ...d.analytics,
    }));

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    Performance Comparison
                </CardTitle>
                <CardDescription>
                    Task analytics for the selected users over the last 30 days.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={chartData} layout="horizontal" margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} />
                            <XAxis type="number" allowDecimals={false} />
                            <Tooltip
                                contentStyle={{
                                    background: "hsl(var(--background))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "var(--radius)",
                                    fontSize: '12px'
                                }}
                            />
                            <Legend wrapperStyle={{fontSize: '12px', paddingTop: '10px'}}/>
                            <Bar dataKey="completed" name="Completed" fill="hsl(var(--chart-2))" />
                            <Bar dataKey="inProgress" name="In Progress" fill="hsl(var(--primary))" />
                            <Bar dataKey="notStarted" name="Not Started" fill="hsl(var(--muted-foreground))" />
                            <Bar dataKey="overdue" name="Overdue" fill="hsl(var(--destructive))" />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}

function ComparisonView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [comparisonData, setComparisonData] = useState<ComparisonData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const idsParam = searchParams.get('ids');
        if (idsParam) {
            const userIds = idsParam.split(',');
            setLoading(true);
            getComparisonDataAction(userIds)
                .then(result => {
                    if (result.success) {
                        setComparisonData(result.data!);
                    } else {
                        setError(result.error ?? 'Failed to load comparison data.');
                    }
                })
                .catch(() => setError('An unexpected error occurred.'))
                .finally(() => setLoading(false));
        } else {
            router.push('/profiles'); // Redirect if no IDs are provided
        }
    }, [searchParams, router]);
    
    const numColumns = comparisonData.length;
    const gridColsClass = `grid-cols-1 md:grid-cols-2 lg:grid-cols-${Math.min(numColumns, 4)}`;


    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Users className="h-8 w-8 text-primary" />
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">User Comparison</h1>
                        <p className="text-muted-foreground">A side-by-side look at employee profiles, skills, and performance.</p>
                    </div>
                </div>
                <Button variant="outline" onClick={() => router.push('/profiles')}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Profiles
                </Button>
            </div>

            {loading ? (
                <div className="grid gap-6" style={{gridTemplateColumns: `repeat(${searchParams.get('ids')?.split(',').length ?? 2}, 1fr)`}}>
                    {[...Array(searchParams.get('ids')?.split(',').length ?? 2)].map((_, i) => (
                        <Skeleton key={i} className="h-[400px] w-full" />
                    ))}
                </div>
            ) : error ? (
                <p className="text-destructive text-center">{error}</p>
            ) : (
                <>
                    <div className={`grid ${gridColsClass} gap-6`}>
                        {comparisonData.map(data => (
                            <ComparisonCard key={data.user.uid} user={data.user} />
                        ))}
                    </div>
                    {comparisonData.length > 0 && (
                        <PerformanceComparisonChart data={comparisonData} />
                    )}
                </>
            )}
        </div>
    );
}


export default function ComparePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ComparisonView />
        </Suspense>
    );
}
