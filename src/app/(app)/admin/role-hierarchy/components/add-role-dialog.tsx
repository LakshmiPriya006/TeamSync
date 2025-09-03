
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Role } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { addRoleAction } from '../actions';
import { LoaderCircle } from 'lucide-react';

interface AddRoleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRoleAdded: () => void;
  existingRoles: Role[];
}

export function AddRoleDialog({ isOpen, onOpenChange, onRoleAdded, existingRoles }: AddRoleDialogProps) {
  const [newRoleName, setNewRoleName] = useState('');
  const [aboveRoleId, setAboveRoleId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!newRoleName || !aboveRoleId) {
      toast({ variant: 'destructive', title: 'All fields are required' });
      return;
    }
    
    setIsLoading(true);
    const result = await addRoleAction(newRoleName, aboveRoleId);
    
    if (result.success) {
      toast({ title: 'Role Added Successfully' });
      onRoleAdded();
      onOpenChange(false);
      setNewRoleName('');
      setAboveRoleId('');
    } else {
      toast({ variant: 'destructive', title: 'Failed to Add Role', description: result.error });
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a New Role</DialogTitle>
          <DialogDescription>
            Create a new role and place it within the existing hierarchy. Ranks will be automatically adjusted.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="role-name">New Role Name</Label>
            <Input
              id="role-name"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g., Sr. Executive"
              disabled={isLoading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="above-role">Place It Above</Label>
            <Select onValueChange={setAboveRoleId} value={aboveRoleId} disabled={isLoading}>
              <SelectTrigger id="above-role">
                <SelectValue placeholder="Select a role to place above" />
              </SelectTrigger>
              <SelectContent>
                {existingRoles.sort((a,b) => b.rank - a.rank).map((role) => (
                  <SelectItem key={role.id} value={role.id} className="capitalize">
                    {role.name}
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
          <Button onClick={handleSubmit} disabled={isLoading || !newRoleName || !aboveRoleId}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Add Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
