
import { getOrganizationHierarchy } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OrgChart } from './components/org-chart';
import { GitMerge } from 'lucide-react';

export default async function AdminOrganizationPage() {
  const hierarchy = await getOrganizationHierarchy();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <GitMerge className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Company Organization Chart</h1>
          <p className="text-muted-foreground">Visualize the entire company's reporting structure.</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Company Hierarchy</CardTitle>
          <CardDescription>
            This chart displays the full organizational structure, starting from the top-level members.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
            <div className="overflow-x-auto">
                <OrgChart data={hierarchy} />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
