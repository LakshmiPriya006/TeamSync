
import type { Timestamp } from 'firebase/firestore';

export type UserRole =
  | 'admin'
  | 'hm'
  | 'manager'
  | 'specialist'
  | 'executive'
  | 'sr-associate'
  | 'associate';

// This is now used for initial seeding or as a fallback.
// The source of truth for ranks will be the 'roles' collection in Firestore.
export const initialRoleRanks: Record<UserRole, number> = {
  associate: 1,
  'sr-associate': 2,
  executive: 3,
  specialist: 4,
  manager: 5,
  hm: 6,
  admin: 99, // Admins can manage anyone
};

export type Role = {
  id: string;
  name: string;
  rank: number;
}

export type UserStatus = 'pending' | 'active' | 'inactive' | 'rejected' | 'incomplete';

export interface AppUser {
  uid: string;
  email: string | null;
  name: string;
  photoURL?: string | null;
  role: UserRole;
  status: UserStatus;
  skills: string[];
  managerId?: string | null;
  managerName?: string; // denormalized for easy display
  teamId?: string; // Could be manager's UID
  teamSize?: number; // Added for manager logic
  rejectionReason?: string; // Added for rejection flow
  phone?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  address?: string;
  joinedAt?: Timestamp;
}

export type TaskStatus = 'not-started' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string; // managerId or self-uid for personal tasks
  isPersonal: boolean;
  status: TaskStatus;
  createdAt: Timestamp;
  dueDate?: Timestamp;
  assignedByName?: string;
}

export type SerializableTask = Omit<Task, 'createdAt' | 'dueDate'> & {
  createdAt: string;
  dueDate?: string;
};

export type SerializableAppUser = Omit<AppUser, 'joinedAt'> & {
    joinedAt?: string;
};
