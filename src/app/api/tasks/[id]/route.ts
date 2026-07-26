import { NextResponse } from 'next/server';
import { getTaskById, saveTask, deleteTask } from '@/lib/fileStorage';
import { Task } from '@/types/task';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const task = await getTaskById(id);
    
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    
    return NextResponse.json(task);
  } catch (error) {
    console.error(`API Error: GET /api/tasks/[id]`, error);
    return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: Task = await request.json();
    
    // Validate
    if (body.id !== id) {
      return NextResponse.json({ error: 'ID mismatch' }, { status: 400 });
    }
    
    // Save
    await saveTask(body);
    
    return NextResponse.json(body);
  } catch (error) {
    console.error(`API Error: PUT /api/tasks/[id]`, error);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deleteTask(id);
    
    if (!success) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(`API Error: DELETE /api/tasks/[id]`, error);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
