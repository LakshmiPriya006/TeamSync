

'use client';

import { useAuth } from '@/components/auth-provider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { getDashboardData } from '@/lib/data';
import { AppUser } from '@/types';
import { Building, GitMerge, Users, Globe } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type TeamData = {
  manager: AppUser | null;
  team: AppUser[];
  coworkers: AppUser[];
  allUsers?: AppUser[];
};

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.charAt(0).toUpperCase() + role.slice(1);
}

function UserListItem({ user, isTeamMember }: { user: AppUser, isTeamMember: boolean }) {
  const { isManager } = useAuth();
  const href = isManager && isTeamMember ? `/assign-task/${user.uid}` : `/profiles#${user.uid}`;
  return (
    <Link href={href} className="flex items-center gap-3 p-2 -mx-2 rounded-md hover:bg-accent/50 transition-colors">
      <Avatar className="h-9 w-9">
        <AvatarImage src={user.photoURL ?? ''} />
        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
      </Avatar>
      <div>
        <p className="font-medium text-sm">{user.name}</p>
        <p className="text-xs text-muted-foreground">{formatRole(user.role)}</p>
      </div>
    </Link>
  );
}


export function TeamView({ userId }: { userId: string }) {
  const [data, setData] = useState<TeamData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const { manager, team, coworkers, allUsers } = await getDashboardData(userId);
        setData({ manager, team, coworkers, allUsers });
      } catch (error) {
        console.error("Failed to fetch team data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [userId]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Organization</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  const hasTeamData = data?.manager || (data?.team && data.team.length > 0) || (data?.coworkers && data.coworkers.length > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            <span>My Organization</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data?.manager && (
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                <GitMerge className="h-4 w-4"/>
                My Manager
            </h4>
            <UserListItem user={data.manager} isTeamMember={false}/>
          </div>
        )}

        {data?.team && data.team.length > 0 && (
          <>
            {data.manager && <Separator />}
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                <Users className="h-4 w-4"/>
                My Team
                </h4>
              <div className="space-y-1">
                {data.team.map((member) => (
                  <UserListItem key={member.uid} user={member} isTeamMember={true}/>
                ))}
              </div>
            </div>
          </>
        )}

        {data?.coworkers && data.coworkers.length > 0 && (
          <>
            {(data.manager || (data.team && data.team.length > 0)) && <Separator />}
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                <Users className="h-4 w-4"/>
                My Co-workers
                </h4>
              <div className="space-y-1">
                {data.coworkers.map((member) => (
                  <UserListItem key={member.uid} user={member} isTeamMember={false}/>
                ))}
              </div>
            </div>
          </>
        )}
        
        {!hasTeamData && data?.allUsers && data.allUsers.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                <Globe className="h-4 w-4"/>
                All Employees
                </h4>
              <div className="space-y-1 max-h-80 overflow-y-auto pr-2">
                {data.allUsers.map((member) => (
                  <UserListItem key={member.uid} user={member} isTeamMember={false}/>
                ))}
              </div>
            </div>
        )}

        {!hasTeamData && (!data?.allUsers || data.allUsers.length === 0) && (
            <p className="text-sm text-muted-foreground text-center py-4">Your organization chart is currently empty.</p>
        )}
      </CardContent>
    </Card>
  );
}

    