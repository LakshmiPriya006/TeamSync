'use client';

import { AppUser } from '@/types';
import { Hand } from 'lucide-react';

export function WelcomeHeader({ user }: { user: AppUser }) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="flex items-center gap-4">
        <div className="bg-accent/20 text-accent-foreground p-3 rounded-full">
            <Hand className="h-7 w-7" />
        </div>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          {getGreeting()}, {user.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">Here's what's happening with your team today.</p>
      </div>
    </div>
  );
}
