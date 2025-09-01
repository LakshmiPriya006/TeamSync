
'use server';

import { createTask as createTaskInDb, updateTaskStatus as updateTaskStatusInDb } from '@/lib/data';
import { Task, TaskStatus } from '@/types';
import { revalidatePath } from 'next/cache';
import { Timestamp } from 'firebase/firestore';

// Omit 'id', 'createdAt', and 'status'. Status will be set to not-started by default.
export async function createTaskAction(taskData: Omit<Task, 'id' | 'createdAt' | 'status'>) {
    try {
        const dataToCreate: Omit<Task, 'id' | 'createdAt'> = {
            ...taskData,
            status: 'not-started',
            // Convert JS Date back to Firestore Timestamp if it exists
            dueDate: taskData.dueDate ? Timestamp.fromDate(new Date(taskData.dueDate)) : undefined,
        };
        await createTaskInDb(dataToCreate);
        revalidatePath('/dashboard');
        revalidatePath(`/assign-task/${taskData.assignedTo}`);
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create task.' };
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
