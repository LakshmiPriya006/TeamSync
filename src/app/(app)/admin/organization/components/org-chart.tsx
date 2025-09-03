
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserNode } from '@/lib/data';
import { Pencil } from 'lucide-react';

function getInitials(name: string) {
  return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (!role) return '';
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

interface OrgChartNodeProps {
    node: UserNode;
    isEditing: boolean;
    onEditUser: (user: UserNode) => void;
}

function OrgChartNode({ node, isEditing, onEditUser }: OrgChartNodeProps) {
    return (
        <div className="flex flex-col items-center">
            {/* User Card */}
            <Card className="min-w-56 shrink-0 bg-card relative group">
                <CardContent className="p-3 flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={node.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(node.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{node.name}</p>
                        <p className="text-xs text-muted-foreground">{formatRole(node.role)}</p>
                    </div>
                     {isEditing && (
                        <Button
                            variant="outline"
                            size="icon"
                            className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => onEditUser(node)}
                        >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit User</span>
                        </Button>
                    )}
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
                            <div className="absolute top-0 left-1/2 right-1/2 h-px bg-border" style={{ left: 'calc(50% - (50% / ' + node.children.length + '))', right: 'calc(50% - (50% / ' + node.children.length + '))' }} />
                        )}
                        <div className="flex justify-center gap-8">
                            {node.children.map((child) => (
                               <div key={child.uid} className="relative flex flex-col items-center pt-8">
                                    {/* Vertical line to child */}
                                    <div className="absolute top-0 h-8 w-px bg-border" />
                                    <OrgChartNode node={child} isEditing={isEditing} onEditUser={onEditUser} />
                               </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export function OrgChart({ data, isEditing, onEditUser }: { data: UserNode[], isEditing: boolean, onEditUser: (user: UserNode) => void; }) {
  if (!data || data.length === 0) {
    return <p className="text-center text-muted-foreground">No active users to display in the hierarchy.</p>;
  }

  return (
    <div className="flex justify-center gap-12 flex-wrap">
      {data.map((rootNode) => (
        <OrgChartNode key={rootNode.uid} node={rootNode} isEditing={isEditing} onEditUser={onEditUser} />
      ))}
    </div>
  );
}
