
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { UserRole } from '@/types';
import { ArrowDown } from 'lucide-react';

const roleColors: Record<UserRole, string> = {
    admin: 'bg-red-500/10 border-red-500/50 text-red-500',
    hm: 'bg-purple-500/10 border-purple-500/50 text-purple-500',
    manager: 'bg-blue-500/10 border-blue-500/50 text-blue-500',
    specialist: 'bg-cyan-500/10 border-cyan-500/50 text-cyan-500',
    executive: 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500',
    'sr-associate': 'bg-yellow-500/10 border-yellow-500/50 text-yellow-500',
    associate: 'bg-orange-500/10 border-orange-500/50 text-orange-500',
};

const roleDescriptions: Record<UserRole, string> = {
    admin: 'System administrator with full access.',
    hm: 'Top-level leaders, responsible for major departments or functions.',
    manager: 'Lead teams of specialists, executives, and associates.',
    specialist: 'Experts in a specific field, reporting to Managers or HMs.',
    executive: 'Senior team members, often mentoring associates.',
    'sr-associate': 'Experienced associates with more responsibility.',
    associate: 'The foundational members of the teams.',
};

function RoleCard({ role }: { role: UserRole }) {
  const formatRoleName = (role: UserRole) => {
    return role.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Card className={`w-full max-w-sm border-2 ${roleColors[role]}`}>
      <CardContent className="p-4 text-center">
        <h3 className="text-lg font-bold">{formatRoleName(role)}</h3>
        <p className="text-xs text-muted-foreground mt-1">{roleDescriptions[role]}</p>
      </CardContent>
    </Card>
  );
}

export function RoleHierarchyChart({ roles }: { roles: UserRole[] }) {
  return (
    <div className="flex flex-col items-center gap-4">
      {roles.map((role, index) => (
        <>
          <RoleCard key={role} role={role} />
          {index < roles.length - 1 && (
            <ArrowDown className="h-8 w-8 text-muted-foreground" />
          )}
        </>
      ))}
    </div>
  );
}
