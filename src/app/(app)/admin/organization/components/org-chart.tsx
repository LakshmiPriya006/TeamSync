
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { UserNode } from '@/lib/data';

function getInitials(name: string) {
  return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function OrgChartNode({ node }: { node: UserNode }) {
    return (
        <div className="flex flex-col items-center">
            {/* User Card */}
            <Card className="min-w-56 shrink-0 z-10 bg-card">
                <CardContent className="p-3 flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={node.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(node.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{node.name}</p>
                        <p className="text-xs text-muted-foreground">{formatRole(node.role)}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Children nodes */}
            {node.children && node.children.length > 0 && (
                <div className="flex flex-col items-center">
                    {/* Vertical line from parent */}
                    <div className="h-8 w-px bg-border" />
                    
                    <div className="relative flex justify-center">
                        {/* Horizontal Line - only if more than one child */}
                        {node.children.length > 1 && (
                            <div className="absolute top-0 left-0 right-0 h-px bg-border" />
                        )}
                        <div className="flex justify-center gap-8">
                            {node.children.map((child, index) => (
                               <div key={child.uid} className="relative flex flex-col items-center pt-8">
                                    {/* Vertical line to child */}
                                    <div className="absolute top-0 h-8 w-px bg-border" />
                                    <OrgChartNode node={child} />
                               </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export function OrgChart({ data }: { data: UserNode[] }) {
  if (!data || data.length === 0) {
    return <p className="text-center text-muted-foreground">No active users to display in the hierarchy.</p>;
  }

  return (
    <div className="flex justify-center gap-12 flex-wrap">
      {data.map((rootNode) => (
        <OrgChartNode key={rootNode.uid} node={rootNode} />
      ))}
    </div>
  );
}
