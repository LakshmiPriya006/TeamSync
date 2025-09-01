'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { UserNode } from '@/lib/data';

function getInitials(name: string) {
  return name?.split(' ').map((n) => n[0]).join('') || '';
}

function OrgChartNode({ node }: { node: UserNode }) {
    return (
        <div className="relative flex flex-col items-center">
            {/* User Card */}
            <Card className="min-w-48 shrink-0 z-10">
                <CardContent className="p-3 flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={node.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(node.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{node.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{node.role}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Children nodes */}
            {node.children && node.children.length > 0 && (
                <>
                    {/* Vertical line from parent */}
                    <div className="absolute top-full h-8 w-px bg-border" />
                    
                    <div className="mt-16 flex justify-center gap-8">
                        {/* Horizontal Line */}
                        {node.children.length > 1 && (
                            <div className="absolute top-16 h-px bg-border"
                                style={{ 
                                    left: `calc(50% - (${(node.children.length - 1)} * (12rem / 2)) - (${(node.children.length - 1)} * (2rem / 2)))`,
                                    right: `calc(50% - (${(node.children.length - 1)} * (12rem / 2)) - (${(node.children.length - 1)} * (2rem / 2)))`
                                }}
                            />
                        )}

                        {node.children.map((child) => (
                           <div key={child.uid} className="relative flex flex-col items-center">
                                {/* Vertical line to child */}
                                <div className="absolute bottom-full h-8 w-px bg-border" />
                                <OrgChartNode node={child} />
                           </div>
                        ))}
                    </div>
                </>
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
