
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Network, Plus, Edit, X } from 'lucide-react';
import { Role } from '@/types';
import { RoleHierarchyChart } from './components/role-hierarchy-chart';
import { useEffect, useState } from 'react';
import { deleteRoleAction, getRolesAction } from './actions';
import { AddRoleDialog } from './components/add-role-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { EditRoleDialog } from './components/edit-role-dialog';


export default function RoleHierarchyPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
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
  
  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setIsEditDialogOpen(true);
  }

  const handleDeleteRole = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteDialogOpen(true);
  }

  const confirmDelete = async () => {
    if (!selectedRole) return;
    const { success, error } = await deleteRoleAction(selectedRole.id);
    if (success) {
      toast({ title: "Role Deleted", description: `The role "${selectedRole.name}" has been removed.` });
      fetchRoles();
    } else {
      toast({ variant: 'destructive', title: "Deletion Failed", description: error });
    }
    setIsDeleteDialogOpen(false);
    setSelectedRole(null);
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
          <div className="flex gap-2 ml-auto">
            <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? "default" : "outline"}>
                {isEditing ? <X className="mr-2 h-4 w-4" /> : <Edit className="mr-2 h-4 w-4" />}
                {isEditing ? "Finish Editing" : "Edit Roles"}
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Role
            </Button>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Chain of Command</CardTitle>
            <CardDescription>
              This chart illustrates the organizational role structure from top to bottom.
              {isEditing && ' Click the icons on a role to edit or delete it.'}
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
                <RoleHierarchyChart 
                    roles={roles.filter(r => r.id !== 'admin')} 
                    isEditing={isEditing}
                    onEditRole={handleEditRole}
                    onDeleteRole={handleDeleteRole}
                />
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
       <EditRoleDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onRoleUpdated={() => {
            setSelectedRole(null);
            fetchRoles();
        }}
        role={selectedRole}
      />
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. Deleting the "{selectedRole?.name}" role may affect users currently assigned to it. You may need to re-assign their roles manually.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedRole(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                    Yes, delete role
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
