'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import TaskBoard from '@/components/TaskBoard';
import AIPanel from '@/components/AIPanel';
import { Task } from '@/types/task';
import styles from './page.module.css';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
      if (data.length > 0 && !selectedTaskId) {
        setSelectedTaskId(data[0].id);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
      setLoading(false);
    }
  };

  const handleCreateTask = async (title: string) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });
      const newTask = await res.json();
      setTasks([newTask, ...tasks]);
      setSelectedTaskId(newTask.id);
    } catch (error) {
      console.error('Failed to create task', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      const newTasks = tasks.filter(t => t.id !== id);
      setTasks(newTasks);
      if (selectedTaskId === id) {
        setSelectedTaskId(newTasks.length > 0 ? newTasks[0].id : null);
      }
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    // Optimistic update
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    
    try {
      await fetch(`/api/tasks/${updatedTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask)
      });
    } catch (error) {
      console.error('Failed to update task', error);
      // Revert on error (in a real app)
    }
  };

  const handleArchiveTask = async (id: string) => {
    const taskToUpdate = tasks.find(t => t.id === id);
    if (!taskToUpdate) return;
    
    const updatedTask = { ...taskToUpdate, isArchived: true };
    await handleUpdateTask(updatedTask);
    
    // Optimistically update selection
    const remainingActive = tasks.filter(t => !t.isArchived && t.id !== id);
    if (remainingActive.length > 0) {
      setSelectedTaskId(remainingActive[0].id);
    } else {
      setSelectedTaskId(null);
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  if (loading) {
    return <div className={styles.loading}>載入中...</div>;
  }

  return (
    <main className={styles.main}>
      <Sidebar 
        tasks={tasks}
        selectedTaskId={selectedTaskId}
        onSelectTask={setSelectedTaskId}
        onCreateTask={handleCreateTask}
        onDeleteTask={handleDeleteTask}
      />
      
      {selectedTask ? (
        <>
          <TaskBoard 
            task={selectedTask}
            onUpdateTask={handleUpdateTask}
          />
          <AIPanel 
            task={selectedTask}
            onArchiveTask={handleArchiveTask}
          />
        </>
      ) : (
        <div className={styles.emptyBoard}>
          <p className="text-muted text-lg">請在左側選擇或新增一個大任務</p>
        </div>
      )}
    </main>
  );
}
