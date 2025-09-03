
import { getRejectedUsers } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserX } from 'lucide-react';
import { RejectedUsersList } from './components/rejected-users-list';

export default async function RejectedUsersPage() {
  const rejectedUsers = await getRejectedUsers();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <UserX className="h-8 w-8 text-destructive" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Rejected Candidates</h1>
          <p className="text-muted-foreground">A log of all user applications that have been rejected.</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Rejected User Applications</CardTitle>
          <CardDescription>
            {rejectedUsers.length > 0 
              ? 'These users were rejected during the approval process.'
              : 'There are no rejected users.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RejectedUsersList initialUsers={rejectedUsers} />
        </CardContent>
      </Card>
    </div>
  );
}
