export type SubtaskStatus = 'todo' | 'in-progress' | 'done';

export interface Subtask {
  id: string;
  title: string;
  note: string;
  status: SubtaskStatus;
  createdAt: string; // ISO Date String
  targetDate: string; // ISO Date String
  order: number;
}

export interface Task {
  id: string;
  title: string;
  goal?: string; // 任務目標
  isArchived?: boolean; // 封存狀態
  createdAt: string; // ISO Date String
  updatedAt: string; // ISO Date String
  subtasks: Subtask[];
}
