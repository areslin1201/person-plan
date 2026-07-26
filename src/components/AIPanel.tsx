import React, { useState } from 'react';
import { Task, Subtask } from '@/types/task';
import { Bot, Copy, Check, CheckCircle2 } from 'lucide-react';
import styles from './AIPanel.module.css';

interface AIPanelProps {
  task: Task;
  onArchiveTask: (id: string) => void;
}

export default function AIPanel({ task, onArchiveTask }: AIPanelProps) {
  const [copied, setCopied] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);

  const doneTasks = task.subtasks.filter(t => t.status === 'done');

  const generatePrompt = () => {
    const formatDate = (dateStr: string) => {
      const d = new Date(dateStr);
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日${d.getHours()}時${d.getMinutes()}分${d.getSeconds()}秒`;
    };

    const formatTasks = (tasks: Subtask[]) => {
      if (tasks.length === 0) return '無\n';
      return tasks.map((t, i) => `${i + 1}. ${t.title} / 備註：${t.note || '無'} / 該任務建制日期${formatDate(t.createdAt)}`).join('\n') + '\n';
    };

    const todoTasks = task.subtasks.filter(t => t.status === 'todo');
    const inProgressTasks = task.subtasks.filter(t => t.status === 'in-progress');

    return `這是我目前的任務狀態與規劃，請幫我讀取這個結構。

我的需求：

我正在進行該任務【${task.title}】
${task.goal ? `任務目標：\n${task.goal}\n` : ''}
目前正在待處理的任務
${formatTasks(todoTasks)}
目前正在進行中的任務
${formatTasks(inProgressTasks)}
目前已完成的任務
${formatTasks(doneTasks)}
幫我評估一下
1. 評估我花費的時間，幫我重新安排還未完成的任務。
2. 根據該任務跟我規劃的細項，若有遺漏的關鍵步驟，請幫我規劃新的子任務。`;
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatePrompt());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className={`${styles.panel} glass-panel`}>
      <div className={styles.header}>
        <h2 className="font-bold flex items-center gap-2">
          <Bot size={20} className="text-primary" /> 
          AI 智能助手
        </h2>
      </div>

      <div className={styles.actions}>
        <button className="btn-primary flex items-center justify-center gap-2" onClick={handleCopyPrompt}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? '已複製內容' : '一鍵匯出任務狀態'}
        </button>
        
        <button 
          className="btn-secondary flex items-center justify-center gap-2"
          onClick={() => setShowCompleted(!showCompleted)}
        >
          <CheckCircle2 size={16} />
          {showCompleted ? '隱藏已完成任務' : '檢視已完成任務'}
        </button>

        {!task.isArchived && (
          <button 
            className={`${styles.archiveBtn} flex items-center justify-center gap-2`}
            onClick={() => {
              if (confirm('確定要完成並封存這個大任務嗎？')) {
                onArchiveTask(task.id);
              }
            }}
          >
            <CheckCircle2 size={16} />
            任務完成 (封存)
          </button>
        )}
      </div>

      {showCompleted && (
        <div className={styles.completedList}>
          <h3 className="font-semibold text-sm mb-2 text-success">已完成 ({doneTasks.length})</h3>
          {doneTasks.length === 0 ? (
            <p className="text-sm text-muted">目前尚無已完成任務</p>
          ) : (
            <ul className={styles.list}>
              {doneTasks.map(t => (
                <li key={t.id} className={styles.completedItem}>
                  <p className="font-medium text-sm">{t.title}</p>
                  {t.note && <p className="text-xs text-muted">{t.note}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
