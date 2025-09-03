
'use client';

import { useState, useEffect } from 'react';
import { Role, SerializableAppUser, UserRole } from '@/types';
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
import { getRolesAction } from '../../role-hierarchy/actions';
import { Label } from '@/components/ui/label';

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
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const { toast } = useToast();

  useEffect(() => {
    async function fetchRoles() {
      const { roles } = await getRolesAction();
      setAllRoles(roles.filter(r => r.id !== 'admin'));
    }
    fetchRoles();
  }, []);

  const handleApproveClick = async (user: SerializableAppUser) => {
    setSelectedUser(user);
    setIsLoading(true);
    setIsApproveDialogOpen(true);
    setSelectedManager('');
    setSuggestion(null);
    setSelectedRole(user.role);

    const res = await getManagerSuggestionAction(user.uid, user.role);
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
    if (!selectedUser || !selectedRole) return;
    
    if (selectedRole !== 'hm' && !selectedManager) {
        toast({ variant: 'destructive', title: 'Please select a manager.' });
        return;
    }

    setIsLoading(true);
    const managerToAssign = selectedRole === 'hm' ? null : selectedManager;
    const res = await approveUserAction(selectedUser.uid, managerToAssign, selectedRole);

    if (res.success) {
      toast({
        variant: 'success',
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
  
  const handleRoleChange = async(newRole: UserRole) => {
    if (!selectedUser) return;
    setSelectedRole(newRole);
    
    if (newRole === 'hm') {
        setManagers([]);
        setSuggestion(null);
        setSelectedManager('');
        return;
    }

    setIsLoading(true);
    setManagers([]);
    setSuggestion(null);
    setSelectedManager('');
    
    const res = await getManagerSuggestionAction(selectedUser.uid, newRole);
    
    if (res.success && res.managers) {
        setManagers(res.managers);
      if (res.suggestion) {
        setSuggestion({ id: res.suggestion.suggestedManagerId, reason: res.suggestion.reason });
        setSelectedManager(res.suggestion.suggestedManagerId);
      }
    } else {
       toast({
        variant: 'destructive',
        title: 'Error getting managers',
        description: res.error,
      });
      if(res.managers) setManagers(res.managers);
    }
    setIsLoading(false);
  }

  return (
    <>
      <div className="rounded-md border">
        <Table className="w-full table-fixed">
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
              You can change the user's role and assign a manager before approving.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
              {isLoading && !suggestion ? (
                <div className="flex items-center justify-center h-48">
                  <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                </div>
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
                    <Label htmlFor="role-select">Assign Role</Label>
                    <Select value={selectedRole} onValueChange={(role) => handleRoleChange(role as UserRole)}>
                      <SelectTrigger id="role-select" className="w-full">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        {allRoles.length > 0 ? allRoles.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {formatRole(role.name)}
                          </SelectItem>
                        )) : (
                            <SelectItem value="no-roles" disabled>
                              No roles found.
                            </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedRole && selectedRole !== 'hm' && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium" htmlFor="manager-select">Assign Manager</Label>
                      <Select value={selectedManager} onValueChange={setSelectedManager}>
                        <SelectTrigger id="manager-select" className="w-full" disabled={isLoading}>
                          <SelectValue placeholder={isLoading ? "Loading..." : "Select a manager"} />
                        </SelectTrigger>
                        <SelectContent>
                          {managers.length > 0 ? managers.map((manager) => (
                            <SelectItem key={manager.uid} value={manager.uid}>
                              <div className="flex items-center justify-between w-full">
                                  <div className="flex items-center gap-2">
                                      <span>{manager.name}</span>
                                      {manager.uid === suggestion?.id && <Badge variant="outline">Suggested</Badge>}
                                  </div>
                                  <span className="text-xs text-muted-foreground capitalize">{formatRole(manager.role)}</span>
                              </div>
                            </SelectItem>
                          )) : (
                              <SelectItem value="no-managers" disabled>
                                No eligible managers found for this role.
                              </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <Button 
                    onClick={handleFinalizeApproval} 
                    disabled={isLoading || !selectedRole || (selectedRole !== 'hm' && !selectedManager)}
                    className="mt-4"
                    >
                    {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Finalize Approval
                  </Button>
                </>
              )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
