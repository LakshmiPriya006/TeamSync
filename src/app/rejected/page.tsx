
'use client';

import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/firebase';
import { UserX } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function RejectedPage() {
  const { appUser } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    auth.signOut();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto bg-destructive/20 text-destructive p-3 rounded-full w-fit">
            <UserX className="h-8 w-8" />
          </div>
          <CardTitle className="mt-4 text-2xl">Account Application Rejected</CardTitle>
          <CardDescription>
            We're sorry, your application to join has been rejected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {appUser?.rejectionReason && (
            <div className="text-left bg-secondary p-4 rounded-md">
                <p className="font-semibold text-secondary-foreground">Reason for rejection:</p>
                <p className="text-muted-foreground mt-1">"{appUser.rejectionReason}"</p>
            </div>
          )}
          <p className="text-muted-foreground mt-4">
            If you believe this is a mistake, please contact your administrator. You may sign up again with a different email.
          </p>
          <Button onClick={handleLogout} variant="outline" className="mt-6">
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
