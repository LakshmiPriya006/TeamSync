
'use server';

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  addDoc,
  Timestamp,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import { AppUser, Task, roleRanks, UserRole, SerializableTask } from '@/types';

function serializeTask(task: Task): SerializableTask {
    return {
        ...task,
        createdAt: task.createdAt.toDate().toISOString(),
        dueDate: task.dueDate?.toDate().toISOString() || undefined,
    };
}

export async function getPendingUsers(): Promise<AppUser[]> {
  const q = query(collection(db, 'users'), where('status', '==', 'pending'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => doc.data() as AppUser);
}

export async function getActiveUsers(): Promise<AppUser[]> {
  const q = query(collection(db, 'users'), where('status', '==', 'active'));
  const querySnapshot = await getDocs(q);
  const users = querySnapshot.docs.map((doc) => doc.data() as AppUser);
  // Sort by name client-side to avoid needing a composite index
  return users.sort((a, b) => a.name.localeCompare(b.name));
}


export async function getPotentialManagers(newUserRole: UserRole): Promise<AppUser[]> {
  const newUserRank = roleRanks[newUserRole];
  
  // Get all active users
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('status', '==', 'active'));
  const querySnapshot = await getDocs(q);
  
  const potentialManagers = querySnapshot.docs
    .map(doc => doc.data() as AppUser)
    .filter(user => roleRanks[user.role] > newUserRank); // Filter by rank

  const managerWithTeamSize = await Promise.all(potentialManagers.map(async (manager) => {
    const teamQuery = query(collection(db, 'users'), where('managerId', '==', manager.uid));
    const teamSnapshot = await getDocs(teamQuery);
    return { ...manager, teamSize: teamSnapshot.size };
  }));
  
  // Sort by rank ascending, then by team size ascending
  return managerWithTeamSize.sort((a, b) => {
    const rankDiff = roleRanks[a.role] - roleRanks[b.role];
    if (rankDiff !== 0) return rankDiff;
    return (a.teamSize ?? 0) - (b.teamSize ?? 0);
  });
}


export async function getUser(uid: string): Promise<AppUser | null> {
  // This is a static admin user that does not exist in Firestore.
  // It's used for demonstration purposes.
  if (uid === '14joKMtKyQVzOmNyOLHzjSSHAO72') {
      return {
          uid: '14joKMtKyQVzOmNyOLHzjSSHAO72',
          email: 'admin123@nxtwave.co.in',
          name: 'Admin',
          role: 'admin',
          status: 'active',
          skills: [],
      };
  }
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as AppUser;
  }
  return null;
}

export async function approveUser(uid: string, managerId: string | null) {
  const userRef = doc(db, 'users', uid);
  let manager: AppUser | null = null;
  if(managerId) {
    manager = await getUser(managerId);
    if (!manager) throw new Error('Manager not found');
  }

  await updateDoc(userRef, {
    status: 'active',
    managerId: managerId,
    managerName: manager?.name ?? null,
    teamId: manager?.teamId || manager?.uid || null,
  });
}

export async function rejectUser(uid: string, reason: string) {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
        status: 'rejected',
        rejectionReason: reason,
    });
}


export async function getDashboardData(userId: string): Promise<{
  user: AppUser;
  manager: AppUser | null;
  team: AppUser[];
  coworkers: AppUser[];
  assignedTasks: SerializableTask[];
  personalTasks: SerializableTask[];
}> {
  const user = await getUser(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Admin user should not have a team view, just personal tasks.
  if (user.role === 'admin') {
    const allTasksQuery = query(collection(db, 'tasks'), where('assignedTo', '==', userId));
    const allTasksSnapshot = await getDocs(allTasksQuery);
    const personalTasks = allTasksSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Task))
        .filter(task => task.isPersonal)
        .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
        .map(serializeTask);

    return { user, manager: null, team: [], coworkers: [], assignedTasks: [], personalTasks };
  }
  
  let manager: AppUser | null = null;
  if (user.managerId) {
    manager = await getUser(user.managerId);
  }

  const teamQuery = query(collection(db, 'users'), where('managerId', '==', userId), where('status', '==', 'active'));
  const teamSnapshot = await getDocs(teamQuery);
  const team = teamSnapshot.docs.map(doc => doc.data() as AppUser);

  let coworkers: AppUser[] = [];
  if (user.managerId) {
    const coworkersQuery = query(
      collection(db, 'users'),
      where('managerId', '==', user.managerId),
      where('status', '==', 'active')
    );
    const coworkersSnapshot = await getDocs(coworkersQuery);
    coworkers = coworkersSnapshot.docs
      .map(doc => doc.data() as AppUser)
      .filter(coworker => coworker.uid !== userId);
  }

  // Fetch all tasks for the user, then filter and sort in code to avoid composite indexes.
  const allTasksQuery = query(collection(db, 'tasks'), where('assignedTo', '==', userId));
  const allTasksSnapshot = await getDocs(allTasksQuery);
  const allTasks = allTasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task))
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  
  const assignedTasks = allTasks.filter(task => !task.isPersonal).map(serializeTask);
  const personalTasks = allTasks.filter(task => task.isPersonal).map(serializeTask);

  return { user, manager, team, coworkers, assignedTasks, personalTasks };
}

export async function getAssignedTasksForUser(userId: string): Promise<SerializableTask[]> {
    const q = query(
        collection(db, 'tasks'),
        where('assignedTo', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const tasks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
    
    // Filter out personal tasks and sort in code to avoid composite indexes
    return tasks
        .filter(task => !task.isPersonal)
        .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
        .map(serializeTask);
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt'>) {
  await addDoc(collection(db, 'tasks'), {
    ...task,
    createdAt: Timestamp.now(),
  });
}

export async function toggleTaskCompletion(taskId: string, completed: boolean) {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, { completed });
}

export type UserNode = AppUser & { children: UserNode[] };

export async function getOrganizationHierarchy(): Promise<UserNode[]> {
  const users = await getActiveUsers();
  const usersMap = new Map<string, UserNode>(
    users.map(user => ({ ...user, children: [] })).map(node => [node.uid, node])
  );
  
  const roots: UserNode[] = [];

  usersMap.forEach(node => {
    if (node.managerId && usersMap.has(node.managerId)) {
      const manager = usersMap.get(node.managerId);
      if (manager) {
        manager.children.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  return roots.sort((a,b) => roleRanks[b.role] - roleRanks[a.role]);
}
