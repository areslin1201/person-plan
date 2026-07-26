import { NextResponse } from 'next/server';
import { getAllTasks, saveTask } from '@/lib/fileStorage';
import { Task } from '@/types/task';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const tasks = await getAllTasks();
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('API Error: GET /api/tasks', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const newTask: Task = {
      id: uuidv4(),
      title: body.title,
      createdAt: now,
      updatedAt: now,
      subtasks: [],
    };

    await saveTask(newTask);
    
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    console.error('API Error: POST /api/tasks', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
