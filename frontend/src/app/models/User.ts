export type UserRole = 'ADMIN' | 'MANAGER' | 'WORKER';

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  isDemo: boolean;
  isActive: boolean;
}

export interface Branch {
  id: string;
  name: string;
  isActive: boolean;
}

export interface User {
  id: string;
  branchId: string | null;
  name: string;
  email: string | null;
  role: UserRole;
  isActive: boolean;
}
