
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Network, Plus, Edit } from 'lucide-react';
import { Role } from '@/types';
import { RoleHierarchyChart } from './components/role-hierarchy-chart';
import { useEffect, useState } from 'react';
import { getRolesAction } from './actions';
import { AddRoleDialog } from './components/add-role-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function RoleHierarchyPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchRoles = async () => {
    setLoading(true);
    const { roles: fetchedRoles, error } = await getRolesAction();
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not load roles.' });
    } else {
      setRoles(fetchedRoles);
    }
    setLoading(false);
  };
  
  useEffect(() => {
    fetchRoles();
  }, []);

  const handleRoleAdded = () => {
    fetchRoles();
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Network className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Role Hierarchy</h1>
              <p className="text-muted-foreground">A visual guide to the defined reporting structure based on roles.</p>
            </div>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Role
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Chain of Command</CardTitle>
            <CardDescription>
              This chart illustrates the organizational role structure from top to bottom.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 flex justify-center">
              {loading ? (
                <div className="w-full max-w-sm space-y-4">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-8 w-8 mx-auto" />
                  <Skeleton className="h-20 w-full" />
                   <Skeleton className="h-8 w-8 mx-auto" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ) : (
                <RoleHierarchyChart roles={roles.filter(r => r.id !== 'admin')} />
              )}
          </CardContent>
        </Card>
      </div>
      <AddRoleDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onRoleAdded={handleRoleAdded}
        existingRoles={roles.filter(r => r.id !== 'admin')}
      />
    </>
  );
}
