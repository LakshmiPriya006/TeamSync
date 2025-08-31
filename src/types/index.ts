
import type { Timestamp } from 'firebase/firestore';

export type UserRole =
  | 'admin'
  | 'manager'
  | 'associate'
  | 'sr-associate'
  | 'executive'
  | 'specialist'
  | 'hr';

export type UserStatus = 'pending' | 'active' | 'inactive';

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
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string; // managerId or self-uid for personal tasks
  isPersonal: boolean;
  completed: boolean;
  createdAt: Timestamp;
  dueDate?: Timestamp;
}
