
'use server';

import { createTask as createTaskInDb, toggleTaskCompletion as toggleTaskCompletionInDb } from '@/lib/data';
import { Task } from '@/types';
import { revalidatePath } from 'next/cache';

export async function createTaskAction(taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) {
    try {
        await createTaskInDb({ ...taskData, completed: false });
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to create task.' };
    }
}

export async function toggleTaskCompletionAction(taskId: string, newStatus: boolean) {
    try {
        await toggleTaskCompletionInDb(taskId, newStatus);
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to update task.' };
    }
}

    
