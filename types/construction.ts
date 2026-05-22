
export type ProjectStatus = 'Aktiv' | 'Planlagt' | 'Fullført' | 'Forsinket';

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  manager: string;
  progress: number;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  location: string;
}

export type TaskStatus = 'Ikke startet' | 'I arbeid' | 'Fullført' | 'Sperret';

export interface Task {
  id: string;
  projectId: string;
  name: string;
  status: TaskStatus;
  assignedTo: string;
  dueDate: string;
  priority: 'Lav' | 'Medium' | 'Høy';
}

export type ResourceType = 'Personell' | 'Utstyr' | 'Underleverandør';

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  role: string;
  availability: number; // 0-100
  projects: string[];
}

export interface Document {
  id: string;
  projectId: string;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  updatedAt: string;
  version: string;
}

export interface DashboardMetrics {
  hms: {
    value: number;
    trend: 'up' | 'down' | 'stable';
    label: string;
  };
  progress: {
    total: number;
    completed: number;
    label: string;
  };
  budget: {
    total: number;
    spent: number;
    label: string;
  };
}
