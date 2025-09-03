
'use client';

import { getAllTasksForUser, getUser } from '@/lib/data';
import { AppUser, SerializableTask, TaskStatus } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User, ListTodo, Calendar, AlertCircle, CheckCircle2, Timer, Circle, User as UserIcon, FilePenLine, UserSquare, Briefcase, GitMerge } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { format, isPast, isToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/auth-provider';

function getInitials(name: string) {
    return name?.split(' ').map((n) => n[0]).join('') || '';
}

const formatRole = (role: string) => {
    if (!role) return '';
    if (role === 'hm') return 'HM';
    return role.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const statusIcons: Record<TaskStatus, React.ReactNode> = {
    'not-started': <Circle className="h-5 w-5 text-muted-foreground" />,
    'in-progress': <Timer className="h-5 w-5 text-blue-500" />,
    completed: <CheckCircle2 className="h-5 w-5 text-green-500" />,
};

const statusColors: Record<TaskStatus, string> = {
    'not-started': 'bg-gray-500',
    'in-progress': 'bg-blue-500',
    completed: 'bg-green-500',
};

function TaskCard({ task }: { task: SerializableTask }) {
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    const isOverdue = dueDate ? isPast(dueDate) && !isToday(dueDate) && task.status !== 'completed' : false;

    return (
        <Card className={cn("transition-all", task.status === 'completed' && 'bg-muted/50')}>
            <CardContent className="p-4">
                <div className="flex items-start gap-4">
                     <div className="mt-1">
                        {task.status ? statusIcons[task.status] : statusIcons['not-started']}
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <p className={cn("font-semibold", task.status === 'completed' && "line-through text-muted-foreground")}>
                                {task.title}
                            </p>
                            <Badge variant={task.isPersonal ? "secondary" : "outline"} className="capitalize flex items-center gap-1.5 shrink-0">
                                {task.isPersonal ? <UserIcon className="h-3 w-3" /> : <FilePenLine className="h-3 w-3" />}
                                <span>{task.isPersonal ? "Personal" : "Assigned"}</span>
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
                            {dueDate && (
                                <div className={cn("flex items-center gap-1.5", isOverdue && "text-destructive font-medium")}>
                                    {isOverdue ? <AlertCircle className="h-4 w-4" /> : <Calendar className="h-4 w-4" />}
                                    <span>Due: {format(dueDate, "PPP")}</span>
                                </div>
                            )}
                            {task.status && (
                                <div className="flex items-center gap-1.5">
                                <div className={cn("h-2 w-2 rounded-full", statusColors[task.status])} />
                                <span className="capitalize">{task.status.replace('-', ' ')}</span>
                                </div>
                            )}
                             {task.assignedByName && (
                                <div className="flex items-center gap-1.5">
                                    <UserSquare className="h-4 w-4" />
                                    <span>Assigned by: <span className="font-medium">{task.assignedByName}</span></span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

function PageSkeleton() {
    return (
        <div className="space-y-6">
            <Skeleton className="h-9 w-24" />
            <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-64" />
                    <Skeleton className="h-5 w-56" />
                </div>
            </div>
            <Separator />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
            </div>
        </div>
    )
}

export default function UserTasksPage() {
    const { userId } = useParams();
    const router = useRouter();
    const { isAdmin, appUser: currentUser } = useAuth();
    const { toast } = useToast();
    const [user, setUser] = useState<AppUser | null>(null);
    const [manager, setManager] = useState<AppUser | null>(null);
    const [tasks, setTasks] = useState<SerializableTask[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            if (!userId || typeof userId !== 'string') {
                router.push('/dashboard');
                return;
            }
            // Protect page
            if (!isAdmin) {
                 toast({ variant: 'destructive', title: 'Unauthorized', description: 'You do not have permission to view this page.' });
                 router.push('/dashboard');
                 return;
            }

            try {
                setLoading(true);
                const [fetchedUser, fetchedTasks] = await Promise.all([
                    getUser(userId),
                    getAllTasksForUser(userId)
                ]);

                if (!fetchedUser) {
                    toast({ variant: 'destructive', title: 'User not found' });
                    router.push('/admin/analytics');
                    return;
                }

                setUser(fetchedUser);
                setTasks(fetchedTasks);

                if (fetchedUser.managerId) {
                    const fetchedManager = await getUser(fetchedUser.managerId);
                    setManager(fetchedManager);
                }

            } catch (error) {
                console.error(error);
                toast({ variant: 'destructive', title: 'Failed to load data', description: 'Could not retrieve user tasks.' });
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [userId, router, toast, isAdmin]);


    if (loading) {
        return <PageSkeleton />;
    }

    if (!user) {
        return null;
    }

    return (
        <div className="space-y-6">
            <div>
                <Button variant="outline" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
            </div>
            
             <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 border">
                    <AvatarImage src={user.photoURL ?? ''} />
                    <AvatarFallback className="text-2xl">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">All Tasks for {user.name}</h1>
                    <p className="text-muted-foreground">A complete log of all personal and assigned tasks.</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                            <Briefcase className="h-4 w-4" />
                            <Badge variant="secondary">{formatRole(user.role)}</Badge>
                        </div>
                        {user.managerName && (
                             <div className="flex items-center gap-1.5">
                                <GitMerge className="h-4 w-4" />
                                <span>Manager: <span className="font-semibold text-foreground">{user.managerName}</span></span>
                                {manager && <Badge variant="outline" className="capitalize">{formatRole(manager.role)}</Badge>}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Separator />
            
            {tasks.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {tasks.map(task => (
                        <TaskCard key={task.id} task={task} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <ListTodo className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No Tasks Found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">This user does not have any tasks assigned to them yet.</p>
                </div>
            )}
        </div>
    )
}
