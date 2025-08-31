
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getUser } from '@/lib/data';
import { AppUser } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { createTaskAction } from '../../dashboard/actions';
import { useAuth } from '@/components/auth-provider';
import { ArrowLeft, Briefcase, LoaderCircle, Mail, UserPlus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

export default function AssignTaskPage() {
  const { userId } = useParams();
  const router = useRouter();
  const { appUser: managerUser } = useAuth();
  const { toast } = useToast();

  const [teamMember, setTeamMember] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchUser() {
      try {
        setLoading(true);
        const user = await getUser(userId as string);
        if (!user) {
          toast({ variant: 'destructive', title: 'User not found' });
          router.push('/dashboard');
          return;
        }
        setTeamMember(user);
      } catch (error) {
        console.error("Failed to fetch user", error);
        toast({ variant: 'destructive', title: 'Failed to load user data' });
      } finally {
        setLoading(false);
      }
    }
    if (userId) {
      fetchUser();
    }
  }, [userId, router, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !teamMember || !managerUser) {
        toast({ variant: 'destructive', title: 'Title is required.' });
        return;
    }
    setIsSubmitting(true);
    const res = await createTaskAction({
        title,
        description,
        assignedTo: teamMember.uid,
        assignedBy: managerUser.uid,
        isPersonal: false,
    });

    if(res.success) {
        toast({ title: 'Task Assigned Successfully', description: `${title} has been assigned to ${teamMember.name}.` });
        router.push('/dashboard');
    } else {
        toast({ variant: 'destructive', title: 'Failed to assign task', description: res.error });
    }
    setIsSubmitting(false);
  }

  if (loading) {
    return (
        <div className="space-y-4">
             <Skeleton className="h-8 w-32" />
             <Card>
                <CardHeader><Skeleton className="h-8 w-48" /></CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <div className="space-y-2">
                             <Skeleton className="h-6 w-32" />
                             <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-20 w-full" />
                </CardContent>
                <CardFooter><Skeleton className="h-10 w-24" /></CardFooter>
            </Card>
        </div>
    );
  }

  if (!teamMember) {
    return null; // or a not found component
  }

  return (
    <div className="space-y-6">
        <div>
            <Button variant="ghost" asChild>
                <Link href="/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-6 w-6 text-primary" />
            <span>Assign Task to {teamMember.name}</span>
            </CardTitle>
          <CardDescription>Create a new task and assign it directly to your team member.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
                <div className="flex items-start gap-4 p-4 rounded-md bg-accent/30">
                    <Avatar className="h-16 w-16 border">
                        <AvatarImage src={teamMember.photoURL ?? ''} />
                        <AvatarFallback>{getInitials(teamMember.name)}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1 text-sm">
                        <p className="font-bold text-base text-accent-foreground">{teamMember.name}</p>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Briefcase className="h-4 w-4" />
                            <span className="capitalize">{teamMember.role}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            <span>{teamMember.email}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="title">Task Title</Label>
                    <Input 
                        id="title" 
                        value={title} 
                        onChange={e => setTitle(e.target.value)} 
                        placeholder="e.g., Prepare weekly report" 
                        required
                        disabled={isSubmitting}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea 
                        id="description" 
                        value={description} 
                        onChange={e => setDescription(e.target.value)} 
                        placeholder="Add any extra details, links, or instructions..."
                        disabled={isSubmitting}
                    />
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Assign Task
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
