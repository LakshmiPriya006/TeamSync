
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, UserCog } from 'lucide-react';
import { SerializableAppUser, Role } from '@/types';
import { UserNode } from '@/lib/data';
import { updateUserHierarchy } from '../actions';

interface EditUserDialogProps {
  user: UserNode | null;
  allUsers: SerializableAppUser[];
  allRoles: Role[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUserUpdated: () => void;
}

const formatRoleName = (role: string) => {
    if (!role) return '';
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export function EditUserDialog({ user, allUsers, allRoles, isOpen, onOpenChange, onUserUpdated }: EditUserDialogProps) {
  const [newManagerId, setNewManagerId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      setNewManagerId(user.managerId || null);
      setNewRole(user.role);
    }
  }, [user]);

  const getSubordinateIds = (userNode: UserNode): string[] => {
    let ids: string[] = [userNode.uid];
    for (const child of userNode.children) {
      ids = ids.concat(getSubordinateIds(child));
    }
    return ids;
  };

  const handleSubmit = async () => {
    if (!user || !newRole) {
      toast({ variant: 'destructive', title: 'Role is required' });
      return;
    }
    
    setIsLoading(true);
    const result = await updateUserHierarchy(user.uid, newManagerId, newRole);
    
    if (result.success) {
      toast({ title: 'User Updated Successfully' });
      onUserUpdated();
      onOpenChange(false);
    } else {
      toast({ variant: 'destructive', title: 'Failed to Update User', description: result.error });
    }
    setIsLoading(false);
  };

  if (!user) return null;

  const subordinateIds = getSubordinateIds(user);
  const eligibleManagers = allUsers.filter(u => !subordinateIds.includes(u.uid));

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            Edit {user.name}
          </DialogTitle>
          <DialogDescription>
            Change the role or manager for this user. The organization chart will update accordingly.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="role-select">Role</Label>
            <Select onValueChange={setNewRole} value={newRole} disabled={isLoading}>
              <SelectTrigger id="role-select">
                <SelectValue placeholder="Select a new role" />
              </SelectTrigger>
              <SelectContent>
                {allRoles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {formatRoleName(role.name)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="manager-select">Reports To</Label>
            <Select onValueChange={(val) => setNewManagerId(val === 'none' ? null : val)} value={newManagerId ?? 'none'} disabled={isLoading}>
              <SelectTrigger id="manager-select">
                <SelectValue placeholder="Select a new manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">
                  <span className="text-muted-foreground italic">None (Top-Level)</span>
                </SelectItem>
                {eligibleManagers.map((manager) => (
                  <SelectItem key={manager.uid} value={manager.uid}>
                    {manager.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || (!newRole && !newManagerId)}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
