'use server';

import { recommendOptimalManager } from '@/ai/flows/recommend-optimal-manager';
import { approveUser as approveUserInDb, getPotentialManagers, getUser } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { createTaskAction } from '../dashboard/actions';

export async function getManagerRecommendationAction(newUserUid: string) {
  try {
    const newUser = await getUser(newUserUid);
    const managers = await getPotentialManagers();

    if (!newUser) {
      throw new Error('New user not found');
    }

    const availableManagers = managers.map(m => ({
      id: m.uid,
      name: m.name,
      skills: m.skills,
      teamSize: m.teamSize ?? 0,
    }));

    // For simplicity, team structure is a list of manager-teamSize pairs.
    const teamStructure = managers.map(m => `${m.name} has ${m.teamSize ?? 0} members.`).join('\n');
    
    const recommendation = await recommendOptimalManager({
      newUserSkills: newUser.skills,
      availableManagers,
      teamStructure,
    });

    return {
      success: true,
      recommendation,
      managers,
    };
  } catch (error) {
    console.error(error);
    return { success: false, error: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}

export async function approveUserAction(newUserUid: string, managerUid: string, tasks: { title: string, description: string }[]) {
    try {
        await approveUserInDb(newUserUid, managerUid);
        revalidatePath('/admin');
        revalidatePath('/profiles');
        for (const task of tasks) {
          await createTaskAction({
            title: task.title,
            description: task.description,
            assignedTo: newUserUid,
            assignedBy: managerUid,
            isPersonal: false,
          });
        }
        return { success: true };
    } catch (error) {
        console.error(error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to approve user.' };
    }
}
