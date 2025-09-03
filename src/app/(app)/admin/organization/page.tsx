
'use client';

import { useEffect, useState } from 'react';
import { getOrganizationHierarchy, UserNode } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OrgChart } from './components/org-chart';
import { GitMerge, Edit, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EditUserDialog } from './components/edit-user-dialog';
import { getOrgChartData } from './actions';
import { SerializableAppUser, Role } from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function AdminOrganizationPage() {
  const [hierarchy, setHierarchy] = useState<UserNode[]>([]);
  const [allUsers, setAllUsers] = useState<SerializableAppUser[]>([]);
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserNode | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hierarchyData, orgData] = await Promise.all([
        getOrganizationHierarchy(),
        getOrgChartData()
      ]);
      setHierarchy(hierarchyData);
      setAllUsers(orgData.users);
      setAllRoles(orgData.roles);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Failed to load data', description: 'Could not retrieve organization information.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditUser = (user: UserNode) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
  };
  
  const handleUserUpdated = () => {
    fetchData(); // Refetch all data to rebuild the chart
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <GitMerge className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Company Organization Chart</h1>
              <p className="text-muted-foreground">Visualize and manage the company's reporting structure.</p>
            </div>
          </div>
          <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? "default" : "outline"}>
            {isEditing ? <X className="mr-2 h-4 w-4" /> : <Edit className="mr-2 h-4 w-4" />}
            {isEditing ? "Finish Editing" : "Edit Chart"}
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Company Hierarchy</CardTitle>
            <CardDescription>
              This chart displays the full organizational structure. {isEditing && 'Click the pencil icon on a user to make changes.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
              {loading ? (
                <div className="flex justify-center">
                    <Skeleton className="h-96 w-full" />
                </div>
              ) : (
                <div className="overflow-x-auto p-4">
                  <OrgChart data={hierarchy} isEditing={isEditing} onEditUser={handleEditUser} />
                </div>
              )}
          </CardContent>
        </Card>
      </div>

      <EditUserDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        user={selectedUser}
        allUsers={allUsers}
        allRoles={allRoles}
        onUserUpdated={handleUserUpdated}
      />
    </>
  );
}
