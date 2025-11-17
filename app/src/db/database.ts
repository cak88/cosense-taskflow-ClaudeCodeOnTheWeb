import Dexie, { type EntityTable } from 'dexie';
import type { Task, MetadataCategory } from '../types';

// IndexedDB用の型定義（Dateをstringに変換）
export interface TaskDB extends Omit<Task, 'createdAt' | 'updatedAt' | 'metadata'> {
  createdAt: string;
  updatedAt: string;
  metadata: {
    status?: string;
    stage?: string;
    category?: string;
    assignedTo?: string;
    startDate?: string;  // Date → string
    dueDate?: string;    // Date → string
    customFields: Record<string, string | string[]>;
  };
}

export interface MetadataCategoryDB extends MetadataCategory {
  // MetadataCategoryはそのまま保存可能
}

class TaskFlowDatabase extends Dexie {
  tasks!: EntityTable<TaskDB, 'id'>;
  metadataCategories!: EntityTable<MetadataCategoryDB, 'id'>;

  constructor() {
    super('TaskFlowDB');

    this.version(1).stores({
      tasks: 'id, title, *icons, metadata.status, metadata.stage, metadata.category, metadata.assignedTo, metadata.startDate, metadata.dueDate, createdAt, updatedAt',
      metadataCategories: 'id, name, order'
    });
  }
}

export const db = new TaskFlowDatabase();

// ヘルパー関数: Task → TaskDB
export function taskToDb(task: Task): TaskDB {
  return {
    ...task,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    metadata: {
      ...task.metadata,
      startDate: task.metadata.startDate?.toISOString(),
      dueDate: task.metadata.dueDate?.toISOString(),
    }
  };
}

// ヘルパー関数: TaskDB → Task
export function dbToTask(taskDb: TaskDB): Task {
  return {
    ...taskDb,
    createdAt: new Date(taskDb.createdAt),
    updatedAt: new Date(taskDb.updatedAt),
    metadata: {
      ...taskDb.metadata,
      startDate: taskDb.metadata.startDate ? new Date(taskDb.metadata.startDate) : undefined,
      dueDate: taskDb.metadata.dueDate ? new Date(taskDb.metadata.dueDate) : undefined,
    }
  };
}
