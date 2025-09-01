
'use client';

import { createTaskAction, updateTaskStatusAction } from '@/app/(app)/dashboard/actions';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getDashboardData } from '@/lib/data';
import { AppUser, SerializableTask, TaskStatus } from '@/types';
import { format } from 'date-fns';
import { CheckCircle2, Circle, FilePenLine, ListTodo, LoaderCircle, Plus, User, Timer } from 'lucide-react';
import { useEffect, useState, useOptimistic, ReactNode, Fragment, useTransition } from 'react';

const statusIcons: Record<TaskStatus, ReactNode> = {
    'not-started': <Circle className="h-5 w-5 text-muted-foreground" />,
    'in-progress': <Timer className="h-5 w-5 text-blue-500" />,
    completed: <CheckCircle2 className="h-5 w-5 text-accent" />,
};

const statusText: Record<TaskStatus, string> = {
    'not-started': 'Not Started',
    'in-progress': 'In Progress',
    completed: 'Completed',
};

function TaskItem({ task, onStatusChange }: { task: SerializableTask; onStatusChange: (id: string, status: TaskStatus) => void }) {
  
  const handleSelectChange = (value: string) => {
    onStatusChange(task.id, value as TaskStatus);
  };

  return (
    <div className="flex items-start gap-3 py-3">
       <div className="mt-1">
        {statusIcons[task.status]}
       </div>
      <div className="grid gap-0.5 flex-1">
        <label htmlFor={`task-${task.id}`} className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
          {task.title}
        </label>
        <p className="text-sm text-muted-foreground">{task.description}</p>
        {task.dueDate && (
          <p className="text-xs text-muted-foreground">
            Due: {format(new Date(task.dueDate), 'PPP')}
          </p>
        )}
      </div>
      <Select value={task.status} onValueChange={handleSelectChange} disabled={task.status === 'completed'}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Set status" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="not-started">Not Started</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function TaskList({ tasks, onStatusChange }: { tasks: SerializableTask[]; onStatusChange: (id: string, status: TaskStatus) => void }) {
  if (tasks.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-8">No tasks here. All clear!</p>;
  }
  return (
    <div className="space-y-2">
      {tasks.map((task, index) => (
        <Fragment key={task.id}>
          <TaskItem task={task} onStatusChange={onStatusChange} />
          {index < tasks.length - 1 && <Separator />}
        </Fragment>
      ))}
    </div>
  );
}

function CreateTaskDialog({ children, onTaskCreate, teamMembers }: { children: ReactNode; onTaskCreate: () => void; teamMembers?: AppUser[] }) {
  const { appUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [isPersonal, setIsPersonal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!title) {
      toast({ variant: 'destructive', title: 'Title is required' });
      return;
    }
    if (!isPersonal && !assignedTo) {
      toast({ variant: 'destructive', title: 'Please assign the task to a team member.' });
      return;
    }
    
    setIsLoading(true);
    const res = await createTaskAction({
      title,
      description,
      assignedTo: isPersonal ? appUser!.uid : assignedTo,
      assignedBy: appUser!.uid,
      isPersonal,
    });

    if (res.success) {
      toast({ title: 'Task Created' });
      setTitle('');
      setDescription('');
      setAssignedTo('');
      onTaskCreate();
      setOpen(false);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: res.error });
    }
    setIsLoading(false);
  };
  
  useEffect(() => {
    if(!teamMembers || teamMembers.length === 0){
      setIsPersonal(true);
    } else {
      setIsPersonal(false);
    }
  }, [teamMembers, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            {children}
        </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Finalize Q3 report" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add more details..." />
          </div>
          {teamMembers && teamMembers.length > 0 && (
            <div className="flex items-center space-x-2">
                <Checkbox id="personal-task" checked={isPersonal} onCheckedChange={(checked) => setIsPersonal(!!checked)} />
                <Label htmlFor="personal-task">This is a personal task for myself</Label>
            </div>
          )}
          {teamMembers && teamMembers.length > 0 && !isPersonal && (
            <div className="space-y-2">
              <Label htmlFor="assign-to">Assign to</Label>
              <Select value={assignedTo} onValueChange={setAssignedTo}>
                <SelectTrigger id="assign-to">
                  <SelectValue placeholder="Select a team member" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.map(member => <SelectItem key={member.uid} value={member.uid}>{member.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} disabled={isLoading}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />} Create Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TasksView({ userId }: { userId: string }) {
  const [data, setData] = useState<{ assignedTasks: SerializableTask[]; personalTasks: SerializableTask[]; team: AppUser[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const { appUser, isManager } = useAuth();
  const [isPending, startTransition] = useTransition();


  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    data,
    (state, { taskId, status }: { taskId: string, status: TaskStatus }) => {
      if (!state) return state;
      return {
        ...state,
        assignedTasks: state.assignedTasks.map(t => t.id === taskId ? { ...t, status } : t),
        personalTasks: state.personalTasks.map(t => t.id === taskId ? { ...t, status } : t),
      };
    }
  );

  const fetchData = async () => {
    try {
      // No need to set loading to true here on refetch, causes flicker
      const { assignedTasks, personalTasks, team } = await getDashboardData(userId);
      setData({ assignedTasks, personalTasks, team });
    } catch (error) {
      console.error("Failed to fetch tasks data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [userId]);
  
  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    startTransition(() => {
      setOptimisticTasks({ taskId, status: newStatus });
    });
    await updateTaskStatusAction(taskId, newStatus);
  };
  
  if (loading) {
    return <Card><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>;
  }

  const openAssignedTasks = optimisticTasks?.assignedTasks.filter(t => t.status !== 'completed') ?? [];
  const completedAssignedTasks = optimisticTasks?.assignedTasks.filter(t => t.status === 'completed') ?? [];
  const openPersonalTasks = optimisticTasks?.personalTasks.filter(t => t.status !== 'completed') ?? [];
  const completedPersonalTasks = optimisticTasks?.personalTasks.filter(t => t.status === 'completed') ?? [];
  
  const showOnlyPersonalTasks = !isManager && openAssignedTasks.length === 0 && completedAssignedTasks.length === 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
            <ListTodo className="h-6 w-6 text-primary" />
            <div>
                <CardTitle>My Tasks</CardTitle>
                <CardDescription>All your assigned and personal tasks.</CardDescription>
            </div>
        </div>
        <CreateTaskDialog 
          onTaskCreate={fetchData} 
          teamMembers={isManager ? data?.team : undefined}
        >
          <Button>
            <Plus className="mr-2 h-4 w-4" /> New Task
          </Button>
        </CreateTaskDialog>
      </CardHeader>
      <CardContent>
      {showOnlyPersonalTasks ? (
          <div className="mt-6 space-y-6">
             <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2"><User className="mr-2 h-5 w-5" /> Personal Tasks</h3>
            <div>
                <h3 className="text-base font-semibold text-foreground mb-2">To Do ({openPersonalTasks.length})</h3>
                <TaskList tasks={openPersonalTasks} onStatusChange={handleStatusChange} />
            </div>
            {completedPersonalTasks.length > 0 && (
                <div>
                    <h3 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-accent" />
                        Completed ({completedPersonalTasks.length})
                    </h3>
                    <TaskList tasks={completedPersonalTasks} onStatusChange={handleStatusChange} />
                </div>
            )}
          </div>
        ) : (
          <Tabs defaultValue="assigned">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="assigned"><FilePenLine className="mr-2 h-4 w-4" /> Assigned Tasks</TabsTrigger>
              <TabsTrigger value="personal"><User className="mr-2 h-4 w-4" /> Personal Tasks</TabsTrigger>
            </TabsList>
            <TabsContent value="assigned" className="mt-6 space-y-6">
              <div>
                <h3 className="text-base font-semibold text-foreground mb-2">To Do ({openAssignedTasks.length})</h3>
                <TaskList tasks={openAssignedTasks} onStatusChange={handleStatusChange} />
              </div>
              {completedAssignedTasks.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-accent" />
                      Completed ({completedAssignedTasks.length})
                  </h3>
                  <TaskList tasks={completedAssignedTasks} onStatusChange={handleStatusChange} />
                </div>
              )}
            </TabsContent>
            <TabsContent value="personal" className="mt-6 space-y-6">
              <div>
                  <h3 className="text-base font-semibold text-foreground mb-2">To Do ({openPersonalTasks.length})</h3>
                  <TaskList tasks={openPersonalTasks} onStatusChange={handleStatusChange} />
              </div>
              {completedPersonalTasks.length > 0 && (
                  <div>
                      <h3 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                          Completed ({completedPersonalTasks.length})
                      </h3>
                      <TaskList tasks={completedPersonalTasks} onStatusChange={handleStatusChange} />
                  </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
