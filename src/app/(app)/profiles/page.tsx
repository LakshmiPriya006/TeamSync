
'use client';

import { getActiveUsers } from '@/lib/data';
import { UserProfileCard } from './components/user-profile-card';
import { Users, Check, X, Users2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SerializableAppUser } from '@/types';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

function ProfilesSkeleton() {
    return (
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
                <CardSkeleton key={i} />
            ))}
        </div>
    )
}

function CardSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
    )
}

export default function ProfilesPage() {
  const [users, setUsers] = useState<SerializableAppUser[]>([]);
  const { appUser, isAdmin, isManager } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  const canCompare = isAdmin || isManager;
  
  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            let fetchedUsers = await getActiveUsers();
            // If the user is a manager but not an admin, only show their direct reports
            if (isManager && !isAdmin && appUser) {
                fetchedUsers = fetchedUsers.filter(u => u.managerId === appUser.uid);
            }
            setUsers(fetchedUsers);
        } catch (error) {
            console.error("Failed to load users", error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, [isAdmin, isManager, appUser]);

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
        prev.includes(userId) 
            ? prev.filter(id => id !== userId) 
            : [...prev, userId]
    );
  }

  const handleCompare = () => {
    if (selectedUsers.length > 1) {
        router.push(`/compare?ids=${selectedUsers.join(',')}`);
    }
  }
  
  const cancelSelection = () => {
    setSelectionMode(false);
    setSelectedUsers([]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Users className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Employee Profiles</h1>
            <p className="text-muted-foreground">
                {selectionMode ? `Select users to compare (selected: ${selectedUsers.length})` : "Get to know your team members."}
            </p>
          </div>
        </div>
        {canCompare && !selectionMode && (
             <Button onClick={() => setSelectionMode(true)}>
                <Users2 className="mr-2 h-4 w-4"/>
                Compare Users
            </Button>
        )}
      </div>
      
      {loading ? <ProfilesSkeleton /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {users.map((user) => {
                const isSelected = selectedUsers.includes(user.uid);
                return selectionMode ? (
                    <div key={user.uid} className="relative cursor-pointer" onClick={() => toggleUserSelection(user.uid)}>
                        <UserProfileCard user={user} />
                        {isSelected && (
                             <div className="absolute inset-0 bg-primary/20 rounded-lg border-2 border-primary flex items-center justify-center">
                                <div className="bg-primary text-primary-foreground rounded-full p-2">
                                    <Check className="h-8 w-8" />
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link href={`/profile/${user.uid}`} key={user.uid}>
                        <UserProfileCard user={user} />
                    </Link>
                );
            })}
        </div>
      )}

      {selectionMode && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-auto bg-background/80 backdrop-blur-sm border rounded-full shadow-lg p-2 flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={cancelSelection}>
                <X className="mr-2 h-4 w-4" />
                Cancel
            </Button>
            <Button onClick={handleCompare} disabled={selectedUsers.length < 2}>
                <Users2 className="mr-2 h-4 w-4" />
                Compare ({selectedUsers.length})
            </Button>
        </div>
      )}
    </div>
  );
}
