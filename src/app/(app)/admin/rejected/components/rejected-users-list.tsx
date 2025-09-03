
'use client';

import { useState } from 'react';
import { SerializableAppUser } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { approveUserAction, getManagerSuggestionAction } from '../../actions';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Sparkles, UserCheck, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export function RejectedUsersList({ initialUsers }: { initialUsers: SerializableAppUser[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [selectedUser, setSelectedUser] = useState<SerializableAppUser | null>(null);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{ id: string; reason: string } | null>(null);
  const [managers, setManagers] = useState<SerializableAppUser[]>([]);
  const [selectedManager, setSelectedManager] = useState<string>('');
  const { toast } = useToast();

  const handleApproveClick = async (user: SerializableAppUser) => {
    setSelectedUser(user);
    setIsLoading(true);
    setIsApproveDialogOpen(true);
    setSelectedManager('');
    setSuggestion(null);

    // No need to fetch managers for an HM
    if (user.role === 'hm') {
        setManagers([]);
        setIsLoading(false);
        return;
    }

    const res = await getManagerSuggestionAction(user.uid);
    if (res.success && res.managers) {
      if (res.suggestion) {
        setSuggestion({ id: res.suggestion.suggestedManagerId, reason: res.suggestion.reason });
        setSelectedManager(res.suggestion.suggestedManagerId);
      }
      setManagers(res.managers);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error getting suggestions',
        description: res.error,
      });
      if(res.managers) setManagers(res.managers);
    }
    setIsLoading(false);
  };

  const handleFinalizeApproval = async () => {
    if (!selectedUser) return;
    
    if (selectedUser.role !== 'hm' && !selectedManager) {
        toast({ variant: 'destructive', title: 'Please select a manager.' });
        return;
    }

    setIsLoading(true);
    const managerToAssign = selectedUser.role === 'hm' ? null : selectedManager;
    const res = await approveUserAction(selectedUser.uid, managerToAssign);

    if (res.success) {
      toast({
        title: 'User Approved',
        description: `${selectedUser.name} is now an active member.`,
      });
      setUsers(users.filter((u) => u.uid !== selectedUser.uid));
      setIsApproveDialogOpen(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Approval Failed',
        description: res.error,
      });
    }
    setIsLoading(false);
  };

  return (
    <>
      <div className="rounded-md border">
        <Table className="w-full">
          <TableHeader>
            <TableRow>
              <TableHead style={{ width: '20%' }}>User</TableHead>
              <TableHead style={{ width: '20%' }}>Email</TableHead>
              <TableHead style={{ width: '15%' }}>Role</TableHead>
              <TableHead style={{ width: '25%' }}>Rejection Reason</TableHead>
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
                       <p className="truncate">{user.name}</p>
                    </div>
                  </TableCell>
                  <TableCell className="truncate">{user.email}</TableCell>
                  <TableCell className="capitalize">{formatRole(user.role)}</TableCell>
                  <TableCell>
                      <div className="flex items-start gap-2">
                        <Info className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                        <p className="text-sm text-muted-foreground italic">"{user.rejectionReason || 'No reason provided.'}"</p>
                      </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center items-center gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/profile/${user.uid}`}>View Profile</Link>
                      </Button>
                      <Button size="sm" onClick={() => handleApproveClick(user)} disabled={isLoading && selectedUser?.uid === user.uid}>
                        {isLoading && selectedUser?.uid === user.uid ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <UserCheck className="mr-2 h-4 w-4" />}
                        Approve
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No rejected users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
       {/* Approval Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Approve {selectedUser?.name}</DialogTitle>
            <DialogDescription>
              {selectedUser?.role === 'hm' 
                ? "Approving an HM will make them a top-level user."
                : "Assign a manager to activate this user account. Managers are shown based on role hierarchy."
              }
            </DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-6 py-4">
              {selectedUser?.role === 'hm' ? (
                 <Button onClick={handleFinalizeApproval} disabled={isLoading} className="mt-4">
                    {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Finalize Approval
                </Button>
              ) : (
                <>
                {suggestion && (
                  <Card className="bg-accent/30 border-accent">
                      <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                              <Sparkles className="h-5 w-5 text-accent-foreground" />
                              <h4 className="font-semibold text-accent-foreground">AI Suggestion</h4>
                          </div>
                          <p className="text-sm text-accent-foreground/80">{suggestion.reason}</p>
                      </CardContent>
                  </Card>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="manager-select">Assign Manager</label>
                  <Select value={selectedManager} onValueChange={setSelectedManager}>
                    <SelectTrigger id="manager-select" className="w-full">
                      <SelectValue placeholder="Select a manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {managers.length > 0 ? managers.map((manager) => (
                        <SelectItem key={manager.uid} value={manager.uid}>
                          <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                  <span>{manager.name}</span>
                                  {manager.uid === suggestion?.id && <Badge variant="outline">Suggested</Badge>}
                              </div>
                              <span className="text-xs text-muted-foreground capitalize">{manager.role}</span>
                          </div>
                        </SelectItem>
                      )) : (
                          <SelectItem value="no-managers" disabled>
                            No eligible managers found.
                          </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleFinalizeApproval} 
                  disabled={isLoading || !selectedManager} 
                  className="mt-4"
                  >
                  {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                  Finalize Approval
                </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
