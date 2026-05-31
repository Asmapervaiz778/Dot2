import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const useWorkspaceStore = create(
  persist(
    (set, get) => ({
      enrichment: {},
      activities: [],
      notifications: [],
      remindedTaskIds: [],
      /** Local “projects” for dashboard quick action (not Supabase). */
      projects: [],
      /** Pending invites saved locally for demo workflow. */
      pendingInvites: [],
      /** Tasks state for dashboard and calendar views */
      tasks: [],

      setTasks: (newTasks) => set({ tasks: newTasks }),
      addProject: (name) =>
        set((state) => ({
          projects: [
            { id: genId(), name: name.trim(), createdAt: new Date().toISOString() },
            ...state.projects,
          ].slice(0, 50),
        })),

      addPendingInvite: (email) =>
        set((state) => ({
          pendingInvites: [
            { id: genId(), email: email.trim().toLowerCase(), at: new Date().toISOString() },
            ...state.pendingInvites,
          ].slice(0, 100),
        })),

      setEnrichment: (taskId, patch) =>
        set((state) => ({
          enrichment: {
            ...state.enrichment,
            [String(taskId)]: {
              ...state.enrichment[String(taskId)],
              ...patch,
            },
          },
        })),

      removeEnrichment: (taskId) =>
        set((state) => {
          const next = { ...state.enrichment };
          delete next[String(taskId)];
          return { enrichment: next };
        }),

      addActivity: (message, meta = {}) =>
        set((state) => ({
          activities: [
            {
              id: genId(),
              at: new Date().toISOString(),
              message,
              ...meta,
            },
            ...state.activities,
          ].slice(0, 200),
        })),

      addNotification: (title, body, type = 'info') =>
        set((state) => ({
          notifications: [
            {
              id: genId(),
              at: new Date().toISOString(),
              title,
              body,
              type,
              read: false,
            },
            ...state.notifications,
          ].slice(0, 100),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      clearActivities: () => set({ activities: [] }),

      markReminded: (taskId) =>
        set((state) => ({
          remindedTaskIds: [...new Set([...state.remindedTaskIds, String(taskId)])],
        })),

      getEnrichment: (taskId) => get().enrichment[String(taskId)] || {},
    }),
    { name: 'dot-workspace-v1' }
  )
);
