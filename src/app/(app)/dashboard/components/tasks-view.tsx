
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
import { format, isPast } from 'date-fns';
import { Calendar as CalendarIcon, CheckCircle2, Circle, FilePenLine, ListTodo, LoaderCircle, Plus, User, Timer, AlertCircle } from 'lucide-react';
import { useEffect, useState, useOptimistic, ReactNode, Fragment, useTransition } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

const statusIcons: Record<TaskStatus, ReactNode> = {
    'not-started': <Circle className="h-5 w-5 text-muted-foreground" />,
    'in-progress': <Timer className="h-5 w-5 text-blue-500" />,
    completed: <CheckCircle2 className="h-5 w-5 text-green-500" />,
};

function TaskItem({ task, onStatusChange }: { task: SerializableTask; onStatusChange: (id: string, status: TaskStatus) => void }) {
  const [isPending, startTransition] = useTransition();

  const handleSelectChange = (value: string) => {
    startTransition(() => {
        onStatusChange(task.id, value as TaskStatus);
    });
  };

  const isOverdue = task.dueDate ? isPast(new Date(task.dueDate)) : false;
  const isLocked = isOverdue && task.status !== 'completed';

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
          <p className={cn("text-xs flex items-center gap-1 mt-1", isLocked ? "text-destructive" : "text-muted-foreground")}>
            {isLocked && <AlertCircle className="h-3 w-3" />}
            Due: {format(new Date(task.dueDate), 'PPP')}
          </p>
        )}
      </div>
      <Select value={task.status} onValueChange={handleSelectChange} disabled={isLocked || isPending}>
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

function CreatePersonalTaskDialog({ children, onTaskCreate }: { children: ReactNode; onTaskCreate: () => void; }) {
  const { appUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!title || !appUser) {
      toast({ variant: 'destructive', title: 'Title is required' });
      return;
    }
    
    setIsLoading(true);
    const res = await createTaskAction({
      title,
      description,
      assignedTo: appUser.uid,
      assignedBy: appUser.uid,
      isPersonal: true,
      // Pass dueDate as an ISO string
      dueDate: dueDate?.toISOString() as any,
    });

    if (res.success) {
      toast({ title: 'Personal Task Created' });
      setTitle('');
      setDescription('');
      setDueDate(new Date());
      onTaskCreate();
      setOpen(false);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: res.error });
    }
    setIsLoading(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            {children}
        </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new personal task</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Follow up on project-x" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add more details..." />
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
    setOptimisticTasks({ taskId, status: newStatus });
    await updateTaskStatusAction(taskId, newStatus);
  };
  
  if (loading) {
    return <Card><CardContent><Skeleton className="h-64 w-full" /></CardContent></Card>;
  }

  const openAssignedTasks = optimisticTasks?.assignedTasks.filter(t => t.status !== 'completed') ?? [];
  const completedAssignedTasks = optimisticTasks?.assignedTasks.filter(t => t.status === 'completed') ?? [];
  const openPersonalTasks = optimisticTasks?.personalTasks.filter(t => t.status !== 'completed') ?? [];
  const completedPersonalTasks = optimisticTasks?.personalTasks.filter(t => t.status === 'completed') ?? [];
  
  const showAssignedTasksTab = isManager || (optimisticTasks?.assignedTasks.length ?? 0) > 0;
  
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
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={showAssignedTasksTab ? "assigned" : "personal"}>
            <TabsList className={`grid w-full ${showAssignedTasksTab ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {showAssignedTasksTab && <TabsTrigger value="assigned"><FilePenLine className="mr-2 h-4 w-4" /> Assigned Tasks</TabsTrigger>}
              <TabsTrigger value="personal"><User className="mr-2 h-4 w-4" /> Personal Tasks</TabsTrigger>
            </TabsList>
            {showAssignedTasksTab && (
                <TabsContent value="assigned" className="mt-6 space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-2">To Do ({openAssignedTasks.length})</h3>
                  <TaskList tasks={openAssignedTasks} onStatusChange={handleStatusChange} />
                </div>
                {completedAssignedTasks.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        Completed ({completedAssignedTasks.length})
                    </h3>
                    <TaskList tasks={completedAssignedTasks} onStatusChange={handleStatusChange} />
                  </div>
                )}
              </TabsContent>
            )}
            <TabsContent value="personal" className="mt-6 space-y-6">
              <div className="flex justify-between items-center mb-2">
                  <h3 className="text-base font-semibold text-foreground">To Do ({openPersonalTasks.length})</h3>
                  <CreatePersonalTaskDialog onTaskCreate={fetchData}>
                        <Button size="sm" variant="outline">
                            <Plus className="mr-2 h-4 w-4" /> New Personal Task
                        </Button>
                  </CreatePersonalTaskDialog>
              </div>
              <TaskList tasks={openPersonalTasks} onStatusChange={handleStatusChange} />
              
              {completedPersonalTasks.length > 0 && (
                  <div>
                      <h3 className="text-base font-semibold text-foreground mb-2 flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                          Completed ({completedPersonalTasks.length})
                      </h3>
                      <TaskList tasks={completedPersonalTasks} onStatusChange={handleStatusChange} />
                  </div>
              )}
            </TabsContent>
          </Tabs>
      </CardContent>
    </Card>
  );
}
