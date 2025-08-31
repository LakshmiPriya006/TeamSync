
'use client';

import { useAuth } from '@/components/auth-provider';
import { WelcomeHeader } from './components/welcome-header';
import { TeamView } from './components/team-view';
import { TasksView } from './components/tasks-view';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  // The original file had complex, non-functional server-side auth logic.
  // We delegate auth-dependent rendering to a client component for safety and simplicity.
  return <DashboardClientWrapper />;
}

function DashboardClientWrapper() {
  const { appUser } = useAuth();

  // AuthProvider shows a loading screen and handles redirects.
  // If we're here, loading is false. If appUser is null, a redirect is in progress.
  // We render a skeleton to avoid errors from components expecting a user.
  if (!appUser) {
    return <DashboardSkeleton />;
  }
  
  return (
    <div className="space-y-6">
      <WelcomeHeader user={appUser} />
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <TasksView userId={appUser.uid} />
        </div>
        <div className="space-y-6">
          <TeamView userId={appUser.uid} />
        </div>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
      <div className="space-y-6 animate-pulse">
          <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                  <Skeleton className="h-8 w-64" />
                  <Skeleton className="h-4 w-80" />
              </div>
          </div>
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                  <Skeleton className="h-96 w-full rounded-lg" />
              </div>
              <div className="space-y-6">
                  <Skeleton className="h-80 w-full rounded-lg" />
              </div>
          </div>
      </div>
  )
}
