import { getPendingUsers } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PendingUsersList } from './components/pending-users-list';
import { ShieldCheck } from 'lucide-react';
import { SerializableAppUser } from '@/types';

export default async function AdminPage() {
  const pendingUsers: SerializableAppUser[] = await getPendingUsers();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <ShieldCheck className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage user approvals and team structure.</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Pending User Approvals</CardTitle>
          <CardDescription>
            {pendingUsers.length > 0 
              ? 'Review and approve new users waiting to join the platform.'
              : 'There are no users awaiting approval at this time.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PendingUsersList initialPendingUsers={pendingUsers} />
        </CardContent>
      </Card>
    </div>
  );
}
