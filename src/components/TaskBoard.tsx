import React, { useState } from 'react';
import { Task, Subtask } from '@/types/task';
import { v4 as uuidv4 } from 'uuid';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SubtaskItem from './SubtaskItem';
import { Plus, Edit3, Check } from 'lucide-react';
import styles from './TaskBoard.module.css';

interface TaskBoardProps {
  task: Task;
  onUpdateTask: (task: Task) => void;
}

export default function TaskBoard({ task, onUpdateTask }: TaskBoardProps) {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalText, setGoalText] = useState(task.goal || '');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = task.subtasks.findIndex((s) => s.id === active.id);
      const newIndex = task.subtasks.findIndex((s) => s.id === over.id);
      
      const newSubtasks = arrayMove(task.subtasks, oldIndex, newIndex);
      // update order field
      const updatedSubtasks = newSubtasks.map((s, idx) => ({ ...s, order: idx }));
      
      onUpdateTask({ ...task, subtasks: updatedSubtasks });
    }
  };

  const handleAddSubtask = () => {
    const now = new Date().toISOString();
    const newSubtask: Subtask = {
      id: uuidv4(),
      title: '',
      note: '',
      status: 'todo',
      createdAt: now,
      targetDate: now,
      order: task.subtasks.length,
    };
    onUpdateTask({ ...task, subtasks: [...task.subtasks, newSubtask] });
  };

  const handleUpdateSubtask = (id: string, updates: Partial<Subtask>) => {
    const newSubtasks = task.subtasks.map((s) => 
      s.id === id ? { ...s, ...updates } : s
    );
    onUpdateTask({ ...task, subtasks: newSubtasks });
  };

  const handleDeleteSubtask = (id: string) => {
    const newSubtasks = task.subtasks.filter((s) => s.id !== id);
    onUpdateTask({ ...task, subtasks: newSubtasks });
  };

  const saveGoal = () => {
    onUpdateTask({ ...task, goal: goalText });
    setIsEditingGoal(false);
  };

  // Filter out done tasks and sort by order
  const activeSubtasks = task.subtasks.filter(t => t.status !== 'done');
  const sortedSubtasks = [...activeSubtasks].sort((a, b) => a.order - b.order);

  return (
    <div className={`${styles.board} glass-panel`}>
      <div className={styles.header}>
        <div>
          <h1 className="font-bold text-lg" style={{ fontSize: 24 }}>{task.title}</h1>
          <p className="text-muted text-sm">建立於: {new Date(task.createdAt).toLocaleString()}</p>
        </div>
        {!task.isArchived && (
          <div className="flex items-center gap-2">
            <button 
              className="btn-secondary flex items-center gap-2" 
              onClick={() => {
                if (isEditingGoal) {
                  saveGoal();
                } else {
                  setGoalText(task.goal || '');
                  setIsEditingGoal(true);
                }
              }}
            >
              {isEditingGoal ? <><Check size={16} /> 儲存目標</> : <><Edit3 size={16} /> 編輯任務目標</>}
            </button>
            <button className="btn-primary flex items-center gap-2" onClick={handleAddSubtask}>
              <Plus size={18} /> 新增細項
            </button>
          </div>
        )}
      </div>

      {(task.goal || isEditingGoal) && (
        <div className={styles.goalSection}>
          {isEditingGoal ? (
            <textarea
              autoFocus
              className="input-base w-full"
              rows={3}
              placeholder="請輸入任務目標..."
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              style={{ width: '100%', resize: 'vertical' }}
            />
          ) : (
            <div className={styles.goalDisplay}>
              <h3 className="font-semibold text-sm mb-1 text-muted">🎯 任務目標</h3>
              <p>{task.goal}</p>
            </div>
          )}
        </div>
      )}

      <div className={styles.listContainer}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedSubtasks.map(s => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className={styles.list}>
              {sortedSubtasks.map((subtask) => (
                <SubtaskItem
                  key={subtask.id}
                  subtask={subtask}
                  onUpdate={handleUpdateSubtask}
                  onDelete={handleDeleteSubtask}
                  isArchived={task.isArchived}
                />
              ))}
              {sortedSubtasks.length === 0 && (
                <div className={styles.emptyState}>
                  <p className="text-muted">尚無細項任務，點擊右上角新增。</p>
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
