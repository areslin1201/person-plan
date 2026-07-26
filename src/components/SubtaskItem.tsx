import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Subtask } from '@/types/task';
import { GripVertical, Trash2, Clock, CheckCircle, Circle, PlayCircle } from 'lucide-react';
import styles from './SubtaskItem.module.css';

interface SubtaskItemProps {
  subtask: Subtask;
  onUpdate: (id: string, updates: Partial<Subtask>) => void;
  onDelete: (id: string) => void;
  isArchived?: boolean;
}

export default function SubtaskItem({ subtask, onUpdate, onDelete, isArchived }: SubtaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subtask.id, disabled: isArchived });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleStatusToggle = () => {
    if (isArchived) return;
    const nextStatus = 
      subtask.status === 'todo' ? 'in-progress' : 
      subtask.status === 'in-progress' ? 'done' : 'todo';
    onUpdate(subtask.id, { status: nextStatus });
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`${styles.item} ${styles[subtask.status]} ${isArchived ? styles.archived : ''}`}
    >
      {!isArchived && (
        <div 
          className={styles.dragHandle} 
          {...attributes} 
          {...listeners}
        >
          <GripVertical size={16} />
        </div>
      )}

      <div 
        className={styles.statusToggle} 
        onClick={handleStatusToggle}
        style={{ cursor: isArchived ? 'default' : 'pointer' }}
      >
        {subtask.status === 'todo' && <Circle size={20} className="text-muted" />}
        {subtask.status === 'in-progress' && <PlayCircle size={20} className={styles.iconInProgress} />}
        {subtask.status === 'done' && <CheckCircle size={20} className={styles.iconDone} />}
      </div>

      <div className={styles.content}>
        <input 
          className={styles.titleInput} 
          value={subtask.title}
          onChange={(e) => onUpdate(subtask.id, { title: e.target.value })}
          placeholder="細項標題..."
          readOnly={isArchived}
        />
        <textarea 
          className={styles.noteInput}
          value={subtask.note}
          onChange={(e) => onUpdate(subtask.id, { note: e.target.value })}
          placeholder="添加備註..."
          rows={1}
          readOnly={isArchived}
        />
      </div>

      <div className={styles.meta}>
        <div className={styles.timeGroup}>
          <Clock size={14} className="text-muted" />
          <input 
            type="datetime-local" 
            className={styles.dateInput}
            value={subtask.targetDate ? new Date(subtask.targetDate).toISOString().slice(0, 16) : ''}
            onChange={(e) => onUpdate(subtask.id, { targetDate: new Date(e.target.value).toISOString() })}
            readOnly={isArchived}
            disabled={isArchived}
          />
        </div>
      </div>

      {!isArchived && (
        <button 
          className={styles.deleteBtn}
          onClick={() => onDelete(subtask.id)}
          title="刪除細項"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}
