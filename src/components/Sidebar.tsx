import React, { useState } from 'react';
import { Task } from '@/types/task';
import { Plus, Trash2, Archive } from 'lucide-react';
import styles from './Sidebar.module.css';

interface SidebarProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onCreateTask: (title: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function Sidebar({
  tasks,
  selectedTaskId,
  onSelectTask,
  onCreateTask,
  onDeleteTask,
}: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const activeTasks = tasks.filter(t => !t.isArchived);
  const archivedTasks = tasks.filter(t => t.isArchived);

  const displayedTasks = showArchived ? archivedTasks : activeTasks;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onCreateTask(newTaskTitle.trim());
      setNewTaskTitle('');
      setIsCreating(false);
    }
  };

  return (
    <div className={`${styles.sidebar} glass-panel`}>
      <div className={styles.header}>
        <h2 className="font-bold text-lg">{showArchived ? '已封存任務' : '大任務清單'}</h2>
        <div className="flex gap-2">
          <button 
            className={`btn-icon ${showArchived ? 'text-primary' : ''}`}
            onClick={() => setShowArchived(!showArchived)}
            title={showArchived ? '返回任務清單' : '顯示已封存任務'}
          >
            <Archive size={18} />
          </button>
          {!showArchived && (
            <button 
              className="btn-icon" 
              onClick={() => setIsCreating(!isCreating)}
              title="新增大任務"
            >
              <Plus size={20} />
            </button>
          )}
        </div>
      </div>

      {isCreating && !showArchived && (
        <form onSubmit={handleCreateSubmit} className={styles.createForm}>
          <input
            autoFocus
            type="text"
            className="input-base"
            placeholder="任務名稱..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">新增</button>
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => setIsCreating(false)}
            >
              取消
            </button>
          </div>
        </form>
      )}

      <ul className={styles.taskList}>
        {displayedTasks.map((task) => (
          <li 
            key={task.id} 
            className={`${styles.taskItem} ${selectedTaskId === task.id ? styles.active : ''}`}
            onClick={() => onSelectTask(task.id)}
          >
            <span className={styles.taskTitle}>{task.title}</span>
            <button 
              className={styles.deleteBtn}
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('確定要永久刪除這個大任務嗎？這無法復原。')) {
                  onDeleteTask(task.id);
                }
              }}
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
        {displayedTasks.length === 0 && (
          <li className="text-muted text-sm text-center mt-4">
            {showArchived ? '目前沒有已封存的任務' : '目前沒有任務，趕快新增一個吧！'}
          </li>
        )}
      </ul>
    </div>
  );
}
