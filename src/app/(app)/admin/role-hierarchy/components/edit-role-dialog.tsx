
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Role } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { updateRoleAction } from '../actions';
import { LoaderCircle } from 'lucide-react';

interface EditRoleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRoleUpdated: () => void;
  role: Role | null;
}

export function EditRoleDialog({ isOpen, onOpenChange, onRoleUpdated, role }: EditRoleDialogProps) {
  const [roleName, setRoleName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (role) {
      setRoleName(role.name);
    }
  }, [role]);

  const handleSubmit = async () => {
    if (!role || !roleName) {
      toast({ variant: 'destructive', title: 'Role name cannot be empty.' });
      return;
    }
    
    setIsLoading(true);
    const result = await updateRoleAction(role.id, roleName);
    
    if (result.success) {
      toast({ title: 'Role Updated Successfully' });
      onRoleUpdated();
      onOpenChange(false);
    } else {
      toast({ variant: 'destructive', title: 'Failed to Update Role', description: result.error });
    }
    setIsLoading(false);
  };
  
  if (!role) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>
            Change the name of the role. The role's ID will update automatically.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="role-name">Role Name</Label>
            <Input
              id="role-name"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="e.g., Sr. Executive"
              disabled={isLoading}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !roleName || roleName === role.name}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
