
'use server';

import { addRole as addRoleInDb, getRoles as getRolesFromDb, deleteRole as deleteRoleInDb, updateRole as updateRoleInDb } from '@/lib/data';
import { Role } from '@/types';
import { revalidatePath } from 'next/cache';

export async function getRolesAction(): Promise<{roles: Role[], error?: string}> {
    try {
        const roles = await getRolesFromDb();
        return { roles };
    } catch(error) {
        console.error(error);
        return { roles: [], error: 'Failed to fetch roles.' };
    }
}

export async function addRoleAction(newRoleName: string, aboveRoleId: string): Promise<{success: boolean, error?: string}> {
    try {
        await addRoleInDb(newRoleName, aboveRoleId);
        revalidatePath('/admin/role-hierarchy');
        revalidatePath('/signup');
        revalidatePath('/profile/.*', 'page');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to add role.' };
    }
}

export async function updateRoleAction(roleId: string, newName: string): Promise<{success: boolean, error?: string}> {
    try {
        await updateRoleInDb(roleId, newName);
        revalidatePath('/admin/role-hierarchy');
        revalidatePath('/signup');
        revalidatePath('/profile/.*', 'page');
        revalidatePath('/admin/organization');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to update role.' };
    }
}

export async function deleteRoleAction(roleId: string): Promise<{success: boolean, error?: string}> {
    try {
        await deleteRoleInDb(roleId);
        revalidatePath('/admin/role-hierarchy');
        revalidatePath('/signup');
        revalidatePath('/profile/.*', 'page');
        revalidatePath('/admin/organization');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to delete role.' };
    }
}
