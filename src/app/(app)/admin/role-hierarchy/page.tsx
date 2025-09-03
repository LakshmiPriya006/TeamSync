
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Network } from 'lucide-react';
import { roleRanks, UserRole } from '@/types';
import { RoleHierarchyChart } from './components/role-hierarchy-chart';

export default async function RoleHierarchyPage() {
  const sortedRoles = Object.entries(roleRanks)
    .filter(([role]) => role !== 'admin') // Don't show admin in the chart
    .sort(([, rankA], [, rankB]) => rankB - rankA)
    .map(([role]) => role as UserRole);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Network className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Role Hierarchy</h1>
          <p className="text-muted-foreground">A visual guide to the defined reporting structure based on roles.</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Chain of Command</CardTitle>
          <CardDescription>
            This chart illustrates the organizational role structure from top to bottom.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 flex justify-center">
            <RoleHierarchyChart roles={sortedRoles} />
        </CardContent>
      </Card>
    </div>
  );
}
