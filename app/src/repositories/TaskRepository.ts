import { v4 as uuidv4 } from 'uuid';
import { db, taskToDb, dbToTask } from '../db/database';
import type { Task, ITaskRepository, FilterCondition } from '../types';

export class TaskRepository implements ITaskRepository {
  async create(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const now = new Date();
    const newTask: Task = {
      ...task,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };

    const taskDb = taskToDb(newTask);
    await db.tasks.add(taskDb);

    return newTask;
  }

  async getById(id: string): Promise<Task | null> {
    const taskDb = await db.tasks.get(id);
    return taskDb ? dbToTask(taskDb) : null;
  }

  async getAll(): Promise<Task[]> {
    const tasksDb = await db.tasks.toArray();
    return tasksDb.map(dbToTask);
  }

  async update(id: string, taskUpdate: Partial<Task>): Promise<Task> {
    const existingTaskDb = await db.tasks.get(id);
    if (!existingTaskDb) {
      throw new Error(`Task with id ${id} not found`);
    }

    const existingTask = dbToTask(existingTaskDb);
    const updatedTask: Task = {
      ...existingTask,
      ...taskUpdate,
      id, // IDは変更不可
      createdAt: existingTask.createdAt, // createdAtは変更不可
      updatedAt: new Date(),
      metadata: {
        ...existingTask.metadata,
        ...taskUpdate.metadata,
      }
    };

    const taskDb = taskToDb(updatedTask);
    await db.tasks.put(taskDb);

    return updatedTask;
  }

  async delete(id: string): Promise<void> {
    await db.tasks.delete(id);
  }

  async search(query: string): Promise<Task[]> {
    const lowerQuery = query.toLowerCase();
    const allTasks = await this.getAll();

    return allTasks.filter(task =>
      task.title.toLowerCase().includes(lowerQuery) ||
      task.note?.toLowerCase().includes(lowerQuery) ||
      task.from?.toLowerCase().includes(lowerQuery)
    );
  }

  async filter(conditions: FilterCondition['conditions']): Promise<Task[]> {
    let tasks = await this.getAll();

    // ステータスフィルター
    if (conditions.status && conditions.status.length > 0) {
      tasks = tasks.filter(task =>
        task.metadata.status && conditions.status!.includes(task.metadata.status)
      );
    }

    // ステージフィルター
    if (conditions.stage && conditions.stage.length > 0) {
      tasks = tasks.filter(task =>
        task.metadata.stage && conditions.stage!.includes(task.metadata.stage)
      );
    }

    // カテゴリフィルター
    if (conditions.category && conditions.category.length > 0) {
      tasks = tasks.filter(task =>
        task.metadata.category && conditions.category!.includes(task.metadata.category)
      );
    }

    // 担当者フィルター
    if (conditions.assignedTo && conditions.assignedTo.length > 0) {
      tasks = tasks.filter(task =>
        task.metadata.assignedTo && conditions.assignedTo!.includes(task.metadata.assignedTo)
      );
    }

    // 日付範囲フィルター
    if (conditions.dateRange) {
      const { type, from, to } = conditions.dateRange;
      tasks = tasks.filter(task => {
        const date = type === 'startDate' ? task.metadata.startDate : task.metadata.dueDate;
        if (!date) return false;

        if (from && date < from) return false;
        if (to && date > to) return false;

        return true;
      });
    }

    // テキスト検索
    if (conditions.searchText) {
      tasks = await this.search(conditions.searchText);
    }

    return tasks;
  }

  async bulkCreate(tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Task[]> {
    const now = new Date();
    const newTasks: Task[] = tasks.map(task => ({
      ...task,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    }));

    const tasksDb = newTasks.map(taskToDb);
    await db.tasks.bulkAdd(tasksDb);

    return newTasks;
  }

  async bulkUpdate(updates: Array<{ id: string; data: Partial<Task> }>): Promise<void> {
    const updatePromises = updates.map(({ id, data }) => this.update(id, data));
    await Promise.all(updatePromises);
  }
}

// シングルトンインスタンスをエクスポート
export const taskRepository = new TaskRepository();
