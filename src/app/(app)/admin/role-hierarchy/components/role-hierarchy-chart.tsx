
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Role } from '@/types';
import { ArrowDown } from 'lucide-react';
import React from 'react';


function RoleCard({ role }: { role: Role }) {
  const formatRoleName = (name: string) => {
    return name.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Card className="w-full max-w-sm border-2 border-primary/20 bg-primary/5">
      <CardContent className="p-4 text-center">
        <h3 className="text-lg font-bold text-primary">{formatRoleName(role.name)}</h3>
        <p className="text-xs text-muted-foreground mt-1">Rank: {role.rank}</p>
      </CardContent>
    </Card>
  );
}

export function RoleHierarchyChart({ roles }: { roles: Role[] }) {
  return (
    <div className="flex flex-col items-center gap-4">
      {roles.map((role, index) => (
        <React.Fragment key={role.id}>
          <RoleCard role={role} />
          {index < roles.length - 1 && (
            <ArrowDown className="h-8 w-8 text-muted-foreground" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
