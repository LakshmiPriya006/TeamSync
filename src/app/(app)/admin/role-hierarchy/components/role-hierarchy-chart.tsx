
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Role } from '@/types';
import { ArrowDown, Pencil, Trash2 } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';


function RoleCard({ role, isEditing, onEditRole, onDeleteRole }: { role: Role; isEditing: boolean; onEditRole: (role: Role) => void; onDeleteRole: (role: Role) => void; }) {
  const formatRoleName = (name: string) => {
    return name.replace('-', ' ').split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Card className="w-full max-w-sm border-2 border-primary/20 bg-primary/5 relative group">
      <CardContent className="p-4 text-center">
        <h3 className="text-lg font-bold text-primary">{formatRoleName(role.name)}</h3>
      </CardContent>
       {isEditing && (
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEditRole(role)}>
                    <Pencil className="h-4 w-4" />
                </Button>
                 <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDeleteRole(role)}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        )}
    </Card>
  );
}

export function RoleHierarchyChart({ roles, isEditing, onEditRole, onDeleteRole }: { roles: Role[], isEditing: boolean, onEditRole: (role: Role) => void; onDeleteRole: (role: Role) => void; }) {
  return (
    <div className="flex flex-col items-center gap-4">
      {roles.map((role, index) => (
        <React.Fragment key={role.id}>
          <RoleCard role={role} isEditing={isEditing} onEditRole={onEditRole} onDeleteRole={onDeleteRole} />
          {index < roles.length - 1 && (
            <ArrowDown className="h-8 w-8 text-muted-foreground" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
