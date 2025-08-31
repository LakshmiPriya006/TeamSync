
'use client';

import { useState } from 'react';
import { AppUser } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { approveUserAction, getManagerRecommendationAction } from '../actions';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle, Sparkles, UserCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

export function PendingUsersList({ initialPendingUsers }: { initialPendingUsers: AppUser[] }) {
  const [pendingUsers, setPendingUsers] = useState(initialPendingUsers);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<{ id: string; reason: string, tasks: { title: string, description: string }[] } | null>(null);
  const [managers, setManagers] = useState<AppUser[]>([]);
  const [selectedManager, setSelectedManager] = useState<string>('');
  const { toast } = useToast();

  const handleApproveClick = async (user: AppUser) => {
    setSelectedUser(user);
    setIsDialogOpen(true);
    setIsLoading(true);
    setSelectedManager('');
    setRecommendation(null);

    const res = await getManagerRecommendationAction(user.uid);
    if (res.success && res.recommendation && res.managers) {
      setRecommendation({ id: res.recommendation.recommendedManagerId, reason: res.recommendation.reason, tasks: res.recommendation.generatedTasks });
      setManagers(res.managers);
      setSelectedManager(res.recommendation.recommendedManagerId);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error getting recommendation',
        description: res.error,
      });
      // Still load managers if recommendation fails
      if(res.managers) setManagers(res.managers);
    }
    setIsLoading(false);
  };

  const handleFinalizeApproval = async () => {
    if (!selectedUser || !selectedManager) {
      toast({ variant: 'destructive', title: 'Please select a manager.' });
      return;
    }
    setIsLoading(true);
    const res = await approveUserAction(selectedUser.uid, selectedManager, recommendation?.tasks ?? []);
    if (res.success) {
      toast({
        title: 'User Approved',
        description: `${selectedUser.name} is now an active member.`,
      });
      setPendingUsers(pendingUsers.filter((u) => u.uid !== selectedUser.uid));
      setIsDialogOpen(false);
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
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingUsers.length > 0 ? (
              pendingUsers.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span>{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" onClick={() => handleApproveClick(user)}>
                      <UserCheck className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No pending users.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Approve {selectedUser?.name}</DialogTitle>
            <DialogDescription>Assign a manager to activate this user account.</DialogDescription>
          </DialogHeader>
          {isLoading && !recommendation ? (
            <div className="flex items-center justify-center h-48">
              <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-6 py-4">
              {recommendation && (
                <Card className="bg-accent/30 border-accent">
                    <div className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="h-5 w-5 text-accent-foreground" />
                            <h4 className="font-semibold text-accent-foreground">AI Recommendation</h4>
                        </div>
                        <p className="text-sm text-accent-foreground/80">{recommendation.reason}</p>
                    </div>
                </Card>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="manager-select">Assign Manager</label>
                <Select value={selectedManager} onValueChange={setSelectedManager}>
                  <SelectTrigger id="manager-select" className="w-full">
                    <SelectValue placeholder="Select a manager" />
                  </SelectTrigger>
                  <SelectContent>
                    {managers.map((manager) => (
                      <SelectItem key={manager.uid} value={manager.uid}>
                         <div className="flex items-center gap-2">
                            <span>{manager.name}</span>
                            {manager.uid === recommendation?.id && <Badge variant="outline">Recommended</Badge>}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {recommendation && recommendation.tasks.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Generated Onboarding Tasks
                  </label>
                  <Card className="max-h-48 overflow-y-auto bg-secondary/50">
                    <CardContent className="p-4 space-y-3">
                      {recommendation.tasks.map((task, index) => (
                        <div key={index} className="text-sm">
                          <p className="font-medium text-secondary-foreground">{task.title}</p>
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              <Button onClick={handleFinalizeApproval} disabled={isLoading || !selectedManager} className="mt-4">
                {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Finalize Approval
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
