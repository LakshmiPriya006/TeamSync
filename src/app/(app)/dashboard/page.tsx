import { useAuth } from '@/components/auth-provider';
import { getDashboardData } from '@/lib/data';
import { redirect } from 'next/navigation';
import { WelcomeHeader } from './components/welcome-header';
import { TeamView } from './components/team-view';
import { TasksView } from './components/tasks-view';

export default async function DashboardPage() {
  // This is a server component, so we can't use the useAuth hook directly.
  // We'll simulate getting the current user's ID. In a real app with server-side auth helpers, this would be cleaner.
  // For now, we will assume this is a protected route and redirect if something is off.
  
  // A helper to get user from server context would be ideal.
  // For this exercise, we'll fetch auth state on the client wrapper, and this page will fetch data based on it.
  // Or, we pass the user from the layout, but that's not straightforward with Next.js app router.
  
  // The correct pattern is to get the session on the server. Since we are using client-side Firebase Auth state,
  // the data fetching will happen on a client component inside this page, or we pass the user ID.
  
  // Let's make this page a client component to use the hook.
  // Or better, let's create a client component wrapper inside.

  const { auth, app, firebase } = await import('firebase-admin/auth');
  const { headers } = await import('next/headers');
  const { initializeServerApp } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');

  const authHeader = headers().get('authorization');
  let currentUserId: string | null = null;
  if (authHeader) {
      const token = authHeader.split(' ')[1];
      try {
          const decodedToken = await auth().verifyIdToken(token);
          currentUserId = decodedToken.uid;
      } catch (e) {
          // Token is invalid
      }
  }

  // A simplified way without full server-side auth for this project
  // We will re-do this part on the client.
  
  return (
      <DashboardClientWrapper />
  );
}


function DashboardClientWrapper() {
  const { appUser } = useAuth();

  if (!appUser) {
    redirect('/login');
  }
  
  return (
    <div className="space-y-6">
      <WelcomeHeader user={appUser} />
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <TasksView userId={appUser.uid} teamMembers={appUser.role === 'manager' ? [] : undefined} />
        </div>
        <div className="space-y-6">
          <TeamView userId={appUser.uid} />
        </div>
      </div>
    </div>
  )
}
