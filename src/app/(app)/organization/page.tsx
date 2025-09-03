
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getOrganizationBranchForUser, UserNode } from '@/lib/data';
import { OrgChart } from '@/app/(app)/admin/organization/components/org-chart';
import { Skeleton } from '@/components/ui/skeleton';
import { GitMerge } from 'lucide-react';

function OrgPageSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Skeleton className="h-8 w-8" />
                <div>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </div>
            </div>
            <Card>
                <CardHeader>
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </CardHeader>
                <CardContent className="p-6">
                    <div className="flex justify-center">
                        <Skeleton className="h-96 w-full max-w-2xl" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function OrganizationPage() {
    const { appUser } = useAuth();
    const [hierarchy, setHierarchy] = useState<UserNode[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (appUser) {
            setLoading(true);
            getOrganizationBranchForUser(appUser.uid)
                .then(data => {
                    setHierarchy(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to load organization branch", err);
                    setLoading(false);
                });
        }
    }, [appUser]);

    if (loading || !appUser) {
        return <OrgPageSkeleton />;
    }

    return (
        <div className="space-y-6">
        <div className="flex items-center gap-4">
            <GitMerge className="h-8 w-8 text-primary" />
            <div>
            <h1 className="text-3xl font-bold tracking-tight">My Organization</h1>
            <p className="text-muted-foreground">Your reporting line and immediate team structure.</p>
            </div>
        </div>
        
        <Card>
            <CardHeader>
            <CardTitle>My Team Structure</CardTitle>
            <CardDescription>
                This chart displays your current branch within the organization.
            </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
                <div className="overflow-x-auto">
                    <OrgChart data={hierarchy} />
                </div>
            </CardContent>
        </Card>
        </div>
    );
}
