
'use server';

import { approveUser as approveUserInDb, getPotentialManagers, getUser, rejectUser as rejectUserInDb, updateUser } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { suggestOptimalManager } from '@/ai/flows/suggest-optimal-manager';
import { UserRole } from '@/types';

export async function getManagerSuggestionAction(newUserUid: string) {
  try {
    const newUser = await getUser(newUserUid);
    if (!newUser) {
      throw new Error('New user not found');
    }
    const managers = await getPotentialManagers(newUser.role);

    const availableManagers = managers.map(m => ({
      id: m.uid,
      name: m.name,
      skills: m.skills ?? [],
      teamSize: m.teamSize ?? 0,
    }));

    // For simplicity, team structure is a list of manager-teamSize pairs.
    const teamStructure = managers.map(m => `${m.name} has ${m.teamSize ?? 0} members.`).join('\n');
    
    // AI suggestion for the best fit among the valid managers
    const suggestion = await suggestOptimalManager({
      newUserSkills: newUser.skills ?? [],
      availableManagers,
      teamStructure,
    });

    return {
      success: true,
      suggestion,
      managers,
    };
  } catch (error) {
    console.error(error);
    // If AI fails, still return the list of managers
    if (error instanceof Error && newUserUid) {
        const newUser = await getUser(newUserUid);
        if (newUser) {
            const managers = await getPotentialManagers(newUser.role);
            return {
                success: true,
                suggestion: null,
                managers
            }
        }
    }
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.', managers: [] };
  }
}

export async function approveUserAction(newUserUid: string, managerUid: string | null, newRole?: UserRole) {
    try {
        if (newRole) {
          await updateUser(newUserUid, { role: newRole });
        }
        await approveUserInDb(newUserUid, managerUid);
        revalidatePath('/admin');
        revalidatePath('/admin/rejected');
        revalidatePath('/profiles');
        
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to approve user.' };
    }
}

export async function rejectUserAction(newUserUid: string, reason: string) {
    try {
        await rejectUserInDb(newUserUid, reason);
        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to reject user.' };
    }
}
