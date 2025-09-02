
'use client';

import { SerializableAppUser } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Info } from 'lucide-react';
import Link from 'next/link';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

export function RejectedUsersList({ users }: { users: SerializableAppUser[] }) {

  return (
    <div className="rounded-md border">
        <Table className="table-fixed w-full">
          <TableHeader>
            <TableRow>
              <TableHead style={{ width: '25%' }}>User</TableHead>
              <TableHead style={{ width: '25%' }}>Email</TableHead>
              <TableHead style={{ width: '30%' }}>Rejection Reason</TableHead>
              <TableHead style={{ width: '20%' }} className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="truncate">{user.email}</TableCell>
                  <TableCell>
                      <div className="flex items-start gap-2">
                        <Info className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                        <p className="text-sm text-muted-foreground italic">"{user.rejectionReason || 'No reason provided.'}"</p>
                      </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/profile/${user.uid}`} title="View Profile">
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">View Profile</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No rejected users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
  );
}
