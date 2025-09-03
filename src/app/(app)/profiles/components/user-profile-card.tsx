
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { SerializableAppUser } from '@/types';
import { Briefcase, Mail } from 'lucide-react';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.charAt(0).toUpperCase() + role.slice(1);
}

export function UserProfileCard({ user }: { user: SerializableAppUser }) {
  return (
    <Card id={user.uid} className="transition-all hover:shadow-md hover:-translate-y-1 h-full">
      <CardHeader className="items-center text-center">
        <Avatar className="w-24 h-24 mb-4 border-4 border-background ring-2 ring-primary">
          <AvatarImage src={user.photoURL ?? ''} alt={user.name} />
          <AvatarFallback className="text-3xl">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <h3 className="text-xl font-bold">{user.name}</h3>
        <p className="text-sm text-muted-foreground">{formatRole(user.role)}</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm text-muted-foreground">
            {user.managerName && (
                <div className="flex items-center gap-3">
                    <Briefcase className="h-4 w-4" />
                    <span>Reports to <span className="font-medium text-foreground">{user.managerName}</span></span>
                </div>
            )}
             <div className="flex items-center gap-3">
                <Mail className="h-4 w-4" />
                <span className="text-primary truncate">{user.email}</span>
            </div>
        </div>

        {user.skills && user.skills.length > 0 && (
          <>
            <div className="border-t my-4"></div>
            <div className="space-y-2">
                <h4 className="text-sm font-semibold">Skills</h4>
                <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                            {skill}
                        </Badge>
                    ))}
                </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
