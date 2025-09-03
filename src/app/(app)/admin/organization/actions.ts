
'use server';

import { getActiveUsers, getRoles, updateUser } from '@/lib/data';
import { Role, SerializableAppUser } from '@/types';
import { revalidatePath } from 'next/cache';

export async function getOrgChartData(): Promise<{ roles: Role[]; users: SerializableAppUser[] }> {
    try {
        const [roles, users] = await Promise.all([
            getRoles(),
            getActiveUsers(),
        ]);
        return { 
            roles: roles.filter(r => r.id !== 'admin'), 
            users 
        };
    } catch (error) {
        console.error(error);
        return { roles: [], users: [] };
    }
}

export async function updateUserHierarchy(
    userId: string, 
    newManagerId: string | null, 
    newRole: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const user = await getActiveUsers().then(users => users.find(u => u.uid === userId));
        if (!user) throw new Error("User not found");

        const manager = newManagerId 
            ? await getActiveUsers().then(users => users.find(u => u.uid === newManagerId)) 
            : null;
        
        if (newManagerId && !manager) throw new Error("Manager not found");

        // Prevent assigning a user to be managed by one of their own subordinates
        if (newManagerId) {
            let currentManagerId: string | null | undefined = newManagerId;
            while(currentManagerId) {
                if (currentManagerId === userId) {
                    throw new Error("Cannot assign a user to be managed by one of their own reports.");
                }
                const nextManager = await getActiveUsers().then(users => users.find(u => u.uid === currentManagerId));
                currentManagerId = nextManager?.managerId;
            }
        }
        
        const dataToUpdate: Partial<SerializableAppUser> = {
            managerId: newManagerId,
            managerName: manager?.name ?? '',
            role: newRole as any,
        };

        await updateUser(userId, dataToUpdate);

        revalidatePath('/admin/organization');
        revalidatePath('/organization');
        revalidatePath('/profiles');
        revalidatePath(`/profile/${userId}`);
        
        return { success: true };
    } catch (error) {
        console.error("Failed to update user hierarchy:", error);
        return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}
