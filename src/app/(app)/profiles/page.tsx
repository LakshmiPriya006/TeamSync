
import { getActiveUsers } from '@/lib/data';
import { UserProfileCard } from './components/user-profile-card';
import { Users } from 'lucide-react';
import Link from 'next/link';

export default async function ProfilesPage() {
  const users = await getActiveUsers();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Users className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employee Profiles</h1>
          <p className="text-muted-foreground">Get to know your team members.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {users.map((user) => (
          <Link key={user.uid} href={`/profile/${user.uid}`}>
            <UserProfileCard user={user} />
          </Link>
        ))}
      </div>
    </div>
  );
}
