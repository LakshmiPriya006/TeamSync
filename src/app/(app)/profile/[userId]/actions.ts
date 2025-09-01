
'use server';

import { getUser as getUserFromDb, updateUser as updateUserInDb, serializeUser } from '@/lib/data';
import { AppUser, SerializableAppUser } from '@/types';
import { revalidatePath } from 'next/cache';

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

export async function updateUserAction(uid: string, data: Partial<AppUser>): Promise<{success: boolean, error?: string}> {
    try {
        await updateUserInDb(uid, data);
        revalidatePath(`/profile/${uid}`);
        revalidatePath('/profiles');
        revalidatePath('/admin/organization');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: 'Failed to update profile.' };
    }
}
