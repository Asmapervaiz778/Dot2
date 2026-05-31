import { useEffect } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';

function parseDue(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function useDeadlineReminders(tasks, userId) {
  const addNotification = useWorkspaceStore((s) => s.addNotification);
  const markReminded = useWorkspaceStore((s) => s.markReminded);
  const remindedTaskIds = useWorkspaceStore((s) => s.remindedTaskIds);
  const enrichment = useWorkspaceStore((s) => s.enrichment);

  useEffect(() => {
    if (!userId || !tasks?.length) return;

    const now = new Date();
    const in48h = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    tasks.forEach((task) => {
      const id = String(task.id);
      const dueIso = enrichment[id]?.dueDate || task.due_date;
      const due = parseDue(dueIso);
      if (!due || task.status === 'done') return;
      if (due > in48h) return;
      if (remindedTaskIds.includes(id)) return;

      const days = Math.ceil((due - now) / (24 * 60 * 60 * 1000));
      const label = days < 0 ? 'overdue' : days === 0 ? 'due today' : `due in ${days} day(s)`;

      addNotification(
        'Deadline reminder',
        `"${task.title}" is ${label}.`,
        days < 0 ? 'warning' : 'info'
      );
      markReminded(id);
    });
  }, [tasks, userId, enrichment, remindedTaskIds, addNotification, markReminded]);
}
