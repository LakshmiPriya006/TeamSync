'use client';

import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/firebase';
import { MailCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PendingApprovalPage() {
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
          <div className="mx-auto bg-accent/20 text-accent-foreground p-3 rounded-full w-fit">
            <MailCheck className="h-8 w-8" />
          </div>
          <CardTitle className="mt-4 text-2xl">Check your status!</CardTitle>
          <CardDescription>
            {appUser ? `Hi ${appUser.name}, your account is currently pending approval.` : 'Your account is currently pending approval.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            An administrator has been notified. You will be able to access your dashboard once your account is approved. Please check back later.
          </p>
          <Button onClick={handleLogout} variant="outline" className="mt-6">
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
