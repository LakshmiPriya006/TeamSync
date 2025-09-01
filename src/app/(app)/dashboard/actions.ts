
'use server';

import { createTask as createTaskInDb, updateTaskStatus as updateTaskStatusInDb } from '@/lib/data';
import { Task, TaskStatus } from '@/types';
import { revalidatePath } from 'next/cache';

export async function createTaskAction(taskData: Omit<Task, 'id' | 'createdAt' | 'status'>) {
    try {
        await createTaskInDb({ ...taskData, status: 'not-started' });
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to create task.' };
    }
}

export async function updateTaskStatusAction(taskId: string, newStatus: TaskStatus) {
    try {
        await updateTaskStatusInDb(taskId, newStatus);
        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to update task.' };
    }
}

    
