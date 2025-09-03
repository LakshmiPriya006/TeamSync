
'use server';

import { getRoles as getRolesFromDb, getUser as getUserFromDb, updateUser as updateUserInDb } from '@/lib/data';
import { AppUser, Role, SerializableAppUser } from '@/types';
import { revalidatePath } from 'next/cache';

// This function needs to be moved out of data.ts to avoid the 'use server' conflict
function serializeUser(user: AppUser): SerializableAppUser {
    return {
        ...user,
        joinedAt: user.joinedAt?.toDate().toISOString(),
    }
}

export async function getUserAction(uid: string): Promise<{user: SerializableAppUser | null, error?: string}> {
    try {
        const user = await getUserFromDb(uid);
        if (!user) {
            return { user: null, error: 'User not found.' };
        }
        return { user: serializeUser(user) };
    } catch(error) {
        console.error(error);
        return { user: null, error: 'Failed to fetch user data.'};
    }
}

export async function getRolesAction(): Promise<{roles: Role[], error?: string}> {
    try {
        const roles = await getRolesFromDb();
        return { roles };
    } catch(error) {
        console.error(error);
        return { roles: [], error: 'Failed to fetch roles.' };
    }
}

export async function updateUserAction(uid: string, data: Partial<AppUser>): Promise<{success: boolean, error?: string}> {
    // Admins cannot have their role changed from the UI.
    if(data.role === 'admin') {
        const user = await getUserFromDb(uid);
        if(user?.role !== 'admin') {
            delete data.role;
        }
    }

    try {
        await updateUserInDb(uid, data);
        revalidatePath(`/profile/${uid}`);
        revalidatePath('/profiles');
        revalidatePath('/admin/organization');
        revalidatePath('/admin/role-hierarchy');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to update profile.' };
    }
}
