

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getAssignedTasksForUser, getUser } from '@/lib/data';
import { AppUser, SerializableTask } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { createTaskAction } from '../../dashboard/actions';
import { useAuth } from '@/components/auth-provider';
import { ArrowLeft, Briefcase, CheckCircle2, Circle, ListTodo, LoaderCircle, Mail, UserPlus, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, isPast, isToday } from 'date-fns';
import { cn } from '@/lib/utils';


function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (role === 'hm') return 'HM';
    return role.charAt(0).toUpperCase() + role.slice(1);
}

function AssignedTasksList({ tasks }: { tasks: SerializableTask[] }) {
    if (tasks.length === 0) {
        return <p className="text-sm text-muted-foreground text-center py-4">This user has no assigned tasks.</p>;
    }
    return (
        <div className="space-y-3">
            {tasks.map((task) => {
                 const dueDate = task.dueDate ? new Date(task.dueDate) : null;
                 const isOverdue = dueDate ? isPast(dueDate) && !isToday(dueDate) : false;
                 const isLocked = isOverdue && task.status !== 'completed';
                return (
                    <div key={task.id} className="flex items-start gap-3 p-2 -mx-2 rounded-md">
                        {task.status === 'completed' ? <CheckCircle2 className="h-5 w-5 text-green-500 mt-1" /> : <Circle className="h-5 w-5 text-muted-foreground mt-1" />}
                        <div className="flex-1">
                            <p className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>{task.title}</p>
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                            {dueDate && (
                                <p className={cn("text-xs flex items-center gap-1 mt-1", isLocked ? "text-destructive" : "text-muted-foreground")}>
                                     {isLocked && <AlertCircle className="h-3 w-3" />}
                                    Due: {format(dueDate, 'PPP')}
                                </p>
                            )}
                        </div>
                         <span className="text-xs text-muted-foreground capitalize">{task.status}</span>
                    </div>
                )
            })}
        </div>
    );
}

export default function AssignTaskPage() {
  const { userId } = useParams();
  const router = useRouter();
  const { appUser: managerUser } = useAuth();
  const { toast } = useToast();

  const [teamMember, setTeamMember] = useState<AppUser | null>(null);
  const [assignedTasks, setAssignedTasks] = useState<SerializableTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!userId) return;
      try {
        setLoading(true);
        const user = await getUser(userId as string);
        if (!user) {
          toast({ variant: 'destructive', title: 'User not found' });
          router.push('/dashboard');
          return;
        }
        setTeamMember(user);
        
        const tasks = await getAssignedTasksForUser(userId as string);
        setAssignedTasks(tasks);

      } catch (error) {
        console.error("Failed to fetch user data", error);
        toast({ variant: 'destructive', title: 'Failed to load user data' });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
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
        dueDate: dueDate?.toISOString() as any,
    });

    if(res.success) {
        toast({ title: 'Task Assigned Successfully', description: `${title} has been assigned to ${teamMember.name}.` });
        // Refetch tasks to show the new one
        const tasks = await getAssignedTasksForUser(userId as string);
        setAssignedTasks(tasks);
        // Reset form
        setTitle('');
        setDescription('');
        setDueDate(new Date());

    } else {
        toast({ variant: 'destructive', title: 'Failed to assign task', description: res.error });
    }
    setIsSubmitting(false);
  }

  if (loading) {
    return (
        <div className="space-y-4">
             <Skeleton className="h-8 w-32" />
             <div className="grid md:grid-cols-2 gap-6">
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
                <Card>
                    <CardHeader><Skeleton className="h-8 w-56" /></CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </CardContent>
                </Card>
             </div>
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
        <div className="grid gap-8 md:grid-cols-2">
            <Card>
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
                                    <span>{formatRole(teamMember.role)}</span>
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
                        <div className="space-y-2">
                             <Label htmlFor="due-date">Due Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        id="due-date"
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !dueDate && "text-muted-foreground"
                                        )}
                                        disabled={isSubmitting}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={dueDate}
                                        onSelect={setDueDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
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

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ListTodo className="h-6 w-6 text-primary" />
                        <span>{teamMember.name.split(' ')[0]}'s Assigned Tasks</span>
                    </CardTitle>
                    <CardDescription>A view of all non-personal tasks assigned to this user.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AssignedTasksList tasks={assignedTasks} />
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
