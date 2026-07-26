import fs from 'fs/promises';
import path from 'path';
import { Task } from '../types/task';

const DATA_DIR = path.join(process.cwd(), 'data', 'tasks');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create data directory', error);
  }
}

export async function getAllTasks(): Promise<Task[]> {
  await ensureDataDir();
  try {
    const files = await fs.readdir(DATA_DIR);
    const tasks: Task[] = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(DATA_DIR, file);
        const data = await fs.readFile(filePath, 'utf-8');
        try {
          const task: Task = JSON.parse(data);
          tasks.push(task);
        } catch (e) {
          console.error(`Failed to parse ${file}`, e);
        }
      }
    }
    
    // Sort tasks by updated date descending
    return tasks.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    console.error('Failed to read tasks', error);
    return [];
  }
}

export async function getTaskById(id: string): Promise<Task | null> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, `${id}.json`);
  
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export async function saveTask(task: Task): Promise<void> {
  await ensureDataDir();
  task.updatedAt = new Date().toISOString();
  const filePath = path.join(DATA_DIR, `${task.id}.json`);
  await fs.writeFile(filePath, JSON.stringify(task, null, 2), 'utf-8');
}

export async function deleteTask(id: string): Promise<boolean> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, `${id}.json`);
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}
