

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
  writeBatch,
  runTransaction,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { AppUser, Task, UserRole, SerializableTask, SerializableAppUser, TaskStatus, Role, initialRoleRanks } from '@/types';
import { subDays, isBefore, isAfter, isToday } from 'date-fns';

function serializeTask(task: Task): SerializableTask {
    return {
        ...task,
        createdAt: task.createdAt.toDate().toISOString(),
        dueDate: task.dueDate?.toDate().toISOString() || undefined,
    };
}

function serializeUser(user: AppUser): SerializableAppUser {
    return {
        ...user,
        joinedAt: user.joinedAt?.toDate().toISOString(),
    }
}

// --- Role Management ---

export async function getRoles(): Promise<Role[]> {
    const rolesRef = collection(db, 'roles');
    const q = query(rolesRef, orderBy('rank', 'desc'));
    const snapshot = await getDocs(q);
    
    // If no roles, seed them from initialRoleRanks
    if (snapshot.empty) {
        console.log('No roles found in Firestore, seeding initial roles...');
        const batch = writeBatch(db);
        Object.entries(initialRoleRanks).forEach(([name, rank]) => {
            const roleDoc = doc(rolesRef, name);
            batch.set(roleDoc, { id: name, name, rank });
        });
        await batch.commit();
        // Re-query after seeding
        const seededSnapshot = await getDocs(q);
        return seededSnapshot.docs.map(doc => doc.data() as Role);
    }
    
    return snapshot.docs.map(doc => doc.data() as Role);
}

export async function addRole(newRoleName: string, aboveRoleId: string): Promise<void> {
    await runTransaction(db, async (transaction) => {
        const rolesRef = collection(db, 'roles');
        const allRolesSnapshot = await getDocs(query(rolesRef));
        const allRoles = allRolesSnapshot.docs.map(doc => doc.data() as Role);
        
        const aboveRole = allRoles.find(r => r.id === aboveRoleId);
        if (!aboveRole) {
            throw new Error(`Role with id ${aboveRoleId} not found.`);
        }
        
        const newRank = aboveRole.rank;
        const newRoleId = newRoleName.toLowerCase().replace(/\s+/g, '-');

        const existingRole = allRoles.find(r => r.id === newRoleId);
        if (existingRole) {
            throw new Error(`A role with name "${newRoleName}" already exists.`);
        }

        // Increment rank of all roles at and above the target rank
        for (const role of allRoles) {
            if (role.rank >= newRank) {
                const roleRef = doc(db, 'roles', role.id);
                transaction.update(roleRef, { rank: role.rank + 1 });
            }
        }
        
        // Add the new role
        const newRoleRef = doc(db, 'roles', newRoleId);
        transaction.set(newRoleRef, { id: newRoleId, name: newRoleName, rank: newRank });
    });
}

export async function updateRole(roleId: string, newName: string): Promise<void> {
    const newId = newName.toLowerCase().replace(/\s+/g, '-');
    if (roleId === newId) {
        // Only name is changing, not ID.
        const roleRef = doc(db, 'roles', roleId);
        await updateDoc(roleRef, { name: newName });
        return;
    }
    // ID is also changing, requires read, set, delete.
    await runTransaction(db, async (transaction) => {
        const rolesRef = collection(db, 'roles');
        const existingNewIdDoc = await transaction.get(doc(rolesRef, newId));
        if (existingNewIdDoc.exists()) {
            throw new Error(`A role with the name "${newName}" already exists.`);
        }

        const oldRoleRef = doc(db, 'roles', roleId);
        const oldRoleSnap = await transaction.get(oldRoleRef);
        if (!oldRoleSnap.exists()) {
            throw new Error('Role to update not found.');
        }
        const oldRoleData = oldRoleSnap.data();

        const newRoleRef = doc(db, 'roles', newId);
        transaction.set(newRoleRef, { ...oldRoleData, id: newId, name: newName });
        transaction.delete(oldRoleRef);
    });
}

export async function deleteRole(roleId: string): Promise<void> {
    await runTransaction(db, async (transaction) => {
        const roleToDeleteRef = doc(db, 'roles', roleId);
        const roleToDeleteSnap = await transaction.get(roleToDeleteRef);

        if (!roleToDeleteSnap.exists()) {
            throw new Error('Role to delete not found.');
        }

        const deletedRank = roleToDeleteSnap.data().rank;

        // Delete the role
        transaction.delete(roleToDeleteRef);

        // Decrement the rank of all roles that were above the deleted one
        const rolesRef = collection(db, 'roles');
        const q = query(rolesRef, where('rank', '>', deletedRank));
        const rolesToUpdateSnapshot = await getDocs(q); // Use getDocs outside transaction for reads if possible, but for consistency we do it inside.

        rolesToUpdateSnapshot.forEach(roleDoc => {
            const ref = doc(db, 'roles', roleDoc.id);
            transaction.update(ref, { rank: roleDoc.data().rank - 1 });
        });
    });
}


// --- User Management ---

export async function getPendingUsers(): Promise<SerializableAppUser[]> {
  const q = query(collection(db, 'users'), where('status', '==', 'pending'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => serializeUser(doc.data() as AppUser));
}

export async function getRejectedUsers(): Promise<SerializableAppUser[]> {
  const q = query(collection(db, 'users'), where('status', '==', 'rejected'));
  const querySnapshot = await getDocs(q);
  const users = querySnapshot.docs.map((doc) => doc.data() as AppUser);
  return users
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(serializeUser);
}

export async function getActiveUsers(): Promise<SerializableAppUser[]> {
  const q_users = query(collection(db, 'users'), where('status', '==', 'active'));
  const querySnapshot = await getDocs(q_users);
  const users = querySnapshot.docs.map((doc) => doc.data() as AppUser);
  
  const usersWithManagers = await Promise.all(users.map(async (user) => {
    if (user.managerId) {
      const manager = await getUser(user.managerId);
      return { ...user, managerName: manager?.name || '' };
    }
    return user;
  }));

  // Sort by name client-side to avoid needing a composite index
  return usersWithManagers
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(serializeUser);
}


export async function getPotentialManagers(newUserRole: UserRole): Promise<SerializableAppUser[]> {
  const roles = await getRoles();
  const roleRanks = Object.fromEntries(roles.map(r => [r.id, r.rank]));
  const newUserRank = roleRanks[newUserRole];
  
  // Get all active users
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('status', '==', 'active'));
  const querySnapshot = await getDocs(q);
  
  const potentialManagers = querySnapshot.docs
    .map(doc => doc.data() as AppUser)
    .filter(user => (roleRanks[user.role] ?? 0) > newUserRank); // Filter by rank

  const managerWithTeamSize = await Promise.all(potentialManagers.map(async (manager) => {
    const teamQuery = query(collection(db, 'users'), where('managerId', '==', manager.uid));
    const teamSnapshot = await getDocs(teamQuery);
    return { ...manager, teamSize: teamSnapshot.size };
  }));
  
  // Sort by rank ascending, then by team size ascending
  return managerWithTeamSize.sort((a, b) => {
    const rankDiff = (roleRanks[a.role] ?? 0) - (roleRanks[b.role] ?? 0);
    if (rankDiff !== 0) return rankDiff;
    return (a.teamSize ?? 0) - (b.teamSize ?? 0);
  }).map(serializeUser);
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

export async function updateUser(uid: string, data: Partial<AppUser>): Promise<void> {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, data);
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
  allUsers?: AppUser[]; // Optional field for top-level users
}> {
  const user = await getUser(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Fetch all tasks assigned to the user
  const allTasksQuery = query(collection(db, 'tasks'), where('assignedTo', '==', userId));
  const allTasksSnapshot = await getDocs(allTasksQuery);
  const allTasks = allTasksSnapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() } as Task))
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());

  const personalTasks = allTasks.filter(task => task.isPersonal).map(serializeTask);
  const assignedTasks = allTasks.filter(task => !task.isPersonal).map(serializeTask);
  
  // Admin user should not have a team view, just personal tasks.
  if (user.role === 'admin') {
    return { user, manager: null, team: [], coworkers: [], assignedTasks: [], personalTasks, allUsers: await getActiveUsers() };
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

  // If user has no manager, no team, and no coworkers, they might be a top-level user.
  // In that case, give them a view of all active users.
  if (!manager && team.length === 0 && coworkers.length === 0) {
      const allUsers = await getActiveUsers();
      return { user, manager, team, coworkers, assignedTasks, personalTasks, allUsers };
  }
  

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

export async function getAllTasksForUser(userId: string): Promise<SerializableTask[]> {
    const q = query(
        collection(db, 'tasks'),
        where('assignedTo', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const tasks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
    
    const tasksWithAssigner = await Promise.all(
        tasks.map(async (task) => {
            if (task.assignedBy && !task.isPersonal) {
                const assigner = await getUser(task.assignedBy);
                return { ...task, assignedByName: assigner?.name };
            }
            return task;
        })
    );
    
    // Sort in code to avoid needing a composite index for this query.
    return tasksWithAssigner
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
      .map(task => serializeTask(task as Task & { assignedByName?: string }));
}

export async function createTask(task: Omit<Task, 'id' | 'createdAt'>) {
  await addDoc(collection(db, 'tasks'), {
    ...task,
    createdAt: Timestamp.now(),
  });
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  const taskRef = doc(db, 'tasks', taskId);
  await updateDoc(taskRef, { status });
}

export type UserNode = SerializableAppUser & { children: UserNode[] };

export async function getOrganizationHierarchy(): Promise<UserNode[]> {
  const users = await getActiveUsers();
  const usersMap = new Map<string, UserNode>();
  const roles = await getRoles();
  const roleRanks = Object.fromEntries(roles.map(r => [r.id, r.rank]));
  
  // Initialize map with all users as nodes
  users.forEach(user => {
    usersMap.set(user.uid, { ...user, children: [] });
  });

  const roots: UserNode[] = [];

  usersMap.forEach(node => {
    if (node.managerId && usersMap.has(node.managerId)) {
      const manager = usersMap.get(node.managerId);
      manager?.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots.sort((a,b) => (roleRanks[b.role] ?? 0) - (roleRanks[a.role] ?? 0));
}


export interface AnalyticsData {
  totalTasks: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  overdue: number;
}

export async function getAnalyticsData(userId: string, days: number): Promise<AnalyticsData> {
  const startDate = subDays(new Date(), days);
  
  // First, query for all tasks assigned to the user.
  const q = query(
    collection(db, 'tasks'),
    where('assignedTo', '==', userId)
  );
  const querySnapshot = await getDocs(q);
  
  // Then, filter by date in the backend code to avoid the composite index requirement.
  const allUserTasks = querySnapshot.docs.map(doc => doc.data() as Task);
  const tasks = allUserTasks.filter(task => isAfter(task.createdAt.toDate(), startDate));

  const analytics: AnalyticsData = {
    totalTasks: tasks.length,
    completed: 0,
    inProgress: 0,
    notStarted: 0,
    overdue: 0,
  };

  tasks.forEach(task => {
    if (task.status === 'completed') {
      analytics.completed++;
    } else if (task.status === 'in-progress') {
      analytics.inProgress++;
    } else if (task.status === 'not-started') {
      analytics.notStarted++;
    }

    // Check for overdue
    if (task.dueDate && isBefore(task.dueDate.toDate(), new Date()) && !isToday(task.dueDate.toDate()) && task.status !== 'completed') {
      analytics.overdue++;
    }
  });

  return analytics;
}

export async function getTeamForManager(managerId: string): Promise<AppUser[]> {
    const q = query(collection(db, 'users'), where('managerId', '==', managerId), where('status', '==', 'active'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as AppUser);
}


async function getAllUsersMap(): Promise<Map<string, AppUser>> {
    const q = query(collection(db, 'users'), where('status', '==', 'active'));
    const snapshot = await getDocs(q);
    const map = new Map<string, AppUser>();
    snapshot.forEach(doc => {
        map.set(doc.id, doc.data() as AppUser);
    });
    return map;
}

export async function getOrganizationBranchForUser(userId: string): Promise<UserNode[]> {
    const allUsersMap = await getAllUsersMap();
    if (!allUsersMap.has(userId)) return [];

    const userNodes = new Map<string, UserNode>();
    allUsersMap.forEach(u => userNodes.set(u.uid, { ...serializeUser(u), children: [] }));
    
    // Build the full tree structure first to establish all parent-child relationships
    const roots: UserNode[] = [];
    userNodes.forEach(node => {
        if (node.managerId && userNodes.has(node.managerId)) {
            userNodes.get(node.managerId)!.children.push(node);
        } else {
            roots.push(node);
        }
    });

    const currentUserNode = userNodes.get(userId)!;

    // A manager can see their full branch downwards.
    const teamMembers = await getTeamForManager(userId);
    if (teamMembers.length > 0) {
        // Find the user's top-most manager in the hierarchy to show the full branch.
        let topManager = currentUserNode;
        const visited = new Set<string>();
        while (topManager.managerId && userNodes.has(topManager.managerId)) {
            if(visited.has(topManager.uid)) break; // cycle detection
            visited.add(topManager.uid);
            const parent = userNodes.get(topManager.managerId);
            if (parent) {
                topManager = parent;
            } else {
                break;
            }
        }
        return [topManager];
    } else {
        // For individual contributors, show reporting line up and coworkers.
        const branchNodes = new Map<string, UserNode>();
        
        // Add user and their upward chain
        let current: UserNode | undefined = currentUserNode;
        while (current) {
            // We need a fresh copy of the node to avoid modifying the main `userNodes` map
            const freshNode = { ...userNodes.get(current.uid)!, children: [] };
            branchNodes.set(current.uid, freshNode);
            current = current.managerId ? userNodes.get(current.managerId) : undefined;
        }

        // Add coworkers
        if (currentUserNode.managerId) {
            const manager = userNodes.get(currentUserNode.managerId);
            manager?.children.forEach(child => {
                if (child.uid !== userId) {
                    branchNodes.set(child.uid, { ...child, children: [] });
                }
            });
        }

        // Reconstruct the tree for the branch
        const branchRoots: UserNode[] = [];
        branchNodes.forEach(node => {
            if (node.managerId && branchNodes.has(node.managerId)) {
                branchNodes.get(node.managerId)!.children.push(node);
            } else {
                branchRoots.push(node);
            }
        });
        return branchRoots;
    }
}


export type AllUsersAnalyticsData = (AnalyticsData & {
  userId: string;
  name: string;
  role: UserRole;
  notStarted: number;
});

export async function getAllUsersAnalytics(days: number): Promise<AllUsersAnalyticsData[]> {
    const activeUsers = await getActiveUsers();
    
    const allAnalytics = await Promise.all(
        activeUsers.map(async (user) => {
            if (user.role === 'admin') return null; // Exclude admin from analytics
            const analytics = await getAnalyticsData(user.uid, days);
            return {
                ...analytics,
                userId: user.uid,
                name: user.name,
                role: user.role,
            };
        })
    );

    return allAnalytics.filter(Boolean).sort((a,b) => a.name.localeCompare(b.name)) as AllUsersAnalyticsData[];
}


    

    