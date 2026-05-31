import React, { useState, useEffect } from 'react';
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from '../../services/taskService';
import { getWorkspaceMembers } from '../../services/userService';
import useAuth from '../shared/hooks/useAuth';

const Tasks = ({ limit, showAllTasks, onTaskUpdate }) => {
  const { user, role, isAdmin, isManager, isAdminOrManager } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assigned_to: '',
  });

  const [editingTask, setEditingTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }
    loadTasks();
    if (isAdminOrManager()) {
      loadMembers();
    }
  }, [user, role]);

  const loadTasks = async () => {
    setLoading(true);
    const { data, error } = await getTasks(user.id, role);
    if (!error) {
      setTasks(Array.isArray(data) ? data : []);
    } else {
      console.error('Error loading tasks:', error);
      setTasks([]);
    }
    setLoading(false);
  };

  const loadMembers = async () => {
    const { data, error } = await getWorkspaceMembers();
    if (error) {
      console.error('Error loading members:', error);
      return;
    }
    if (data) {
      setMembers(data.filter((m) => m.id !== user.id));
    }
  };

  const canEditTask = (task) => {
    if (isAdmin()) return true;
    if (isManager()) return true;
    return task.user_id === user.id;
  };

  const canDeleteTask = (task) => {
    if (isAdmin()) return true;
    if (isManager()) return true;
    return task.user_id === user.id;
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;

    const taskData = {
      ...newTask,
      user_id: user.id,
      created_by: user.id,
      status: 'todo',
    };

    const { data, error } = await createTask(taskData);

    if (!error && data?.[0]) {
      setTasks((prev) => [data[0], ...prev]);
      setNewTask({ title: '', description: '', priority: 'medium', assigned_to: '' });
      if (onTaskUpdate) onTaskUpdate();
    } else if (error) {
      console.error('Create task error:', error);
    }
  };

  const handleUpdateTask = async (id, updates) => {
    const { data, error } = await updateTask(id, updates);
    if (!error && data?.[0]) {
      setTasks((prev) => prev.map((t) => (t.id === id ? data[0] : t)));
      setEditingTask(null);
      if (onTaskUpdate) onTaskUpdate();
    } else if (error) {
      console.error('Update task error:', error);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!canDeleteTask(task)) return;
    const { error } = await deleteTask(task.id);
    if (!error) {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      if (onTaskUpdate) onTaskUpdate();
    } else {
      console.error('Delete task error:', error);
    }
  };

  const getAssigneeName = (task) => {
    if (!task.assigned_to) return 'Unassigned';
    if (task.assigned_to === user.id) return 'You';
    const member = members.find((m) => m.id === task.assigned_to);
    return member?.full_name || 'Team Member';
  };

  const filteredTasks = tasks.filter((task) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    const title = (task.title || '').toLowerCase();
    const description = (task.description || '').toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      title.includes(normalizedSearch) ||
      description.includes(normalizedSearch);
    const taskStatus = task.status || 'todo';
    const matchesStatus =
      statusFilter === 'all' || taskStatus === statusFilter;
    const taskPriority = task.priority || 'medium';
    const matchesPriority =
      priorityFilter === 'all' || taskPriority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const priorityRank = {
    high: 3,
    medium: 2,
    low: 1,
  };

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'oldest') {
      return (a.id || 0) - (b.id || 0);
    }
    if (sortBy === 'priority') {
      const aRank = priorityRank[a.priority] || 0;
      const bRank = priorityRank[b.priority] || 0;
      return bRank - aRank;
    }
    return (b.id || 0) - (a.id || 0);
  }).slice(0, showAllTasks ? undefined : (limit || undefined));

  if (loading) {
    return (
      <div style={styles.loader}>
        Loading tasks...
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.title}>Task Management</h2>
        <p style={styles.subtitle}>
          {isAdmin()
            ? 'Full workspace control — manage all tasks and assignments.'
            : isManager()
            ? 'Manage team tasks and assign work to members.'
            : 'Create and track your assigned tasks.'}
        </p>
      </div>

      <div style={styles.createCard}>
        <h3 style={styles.sectionTitle}>Create New Task</h3>
        <div style={styles.formGrid}>
          <input
            placeholder="Task title"
            value={newTask.title}
            onChange={(e) =>
              setNewTask({ ...newTask, title: e.target.value })
            }
            style={styles.input}
          />
          <select
            value={newTask.priority}
            onChange={(e) =>
              setNewTask({ ...newTask, priority: e.target.value })
            }
            style={styles.input}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          {isAdminOrManager() && members.length > 0 && (
            <select
              value={newTask.assigned_to}
              onChange={(e) =>
                setNewTask({ ...newTask, assigned_to: e.target.value })
              }
              style={styles.input}
            >
              <option value="">Assign to me</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name || m.email || 'Member'}
                </option>
              ))}
            </select>
          )}
          <textarea
            placeholder="Description"
            value={newTask.description}
            onChange={(e) =>
              setNewTask({ ...newTask, description: e.target.value })
            }
            style={styles.textarea}
          />
        </div>
        <div style={styles.createActions}>
          <button style={styles.primaryBtn} onClick={handleCreateTask}>
            + Create Task
          </button>
        </div>
      </div>

      <div style={styles.sectionHeaderRow}>
        <h3 style={styles.sectionTitle}>Task List</h3>
        <span style={styles.countPill}>
          {visibleTasks.length} shown / {tasks.length} total
        </span>
      </div>

      <div style={styles.filterRow}>
        <input
          type="text"
          placeholder="Search by title or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.filterInput}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={styles.filterSelect}
        >
          <option value="all">All Status</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          style={styles.filterSelect}
        >
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={styles.filterSelect}
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      <div style={styles.list}>
        {tasks.length === 0 ? (
          <div style={styles.emptyState}>
            <h4 style={styles.emptyTitle}>No tasks yet</h4>
            <p style={styles.emptyText}>Create your first task above to get started.</p>
          </div>
        ) : visibleTasks.length === 0 ? (
          <div style={styles.emptyState}>
            <h4 style={styles.emptyTitle}>No matching tasks</h4>
            <p style={styles.emptyText}>Try changing search text or status filter.</p>
          </div>
        ) : (
          visibleTasks.map((task) => (
            <div key={task.id} style={styles.taskCard}>
              {editingTask?.id === task.id ? (
                <>
                  <input
                    value={editingTask.title}
                    onChange={(e) =>
                      setEditingTask({ ...editingTask, title: e.target.value })
                    }
                    style={styles.input}
                  />

                  <textarea
                    value={editingTask.description}
                    onChange={(e) =>
                      setEditingTask({
                        ...editingTask,
                        description: e.target.value,
                      })
                    }
                    style={styles.textarea}
                  />

                  <div style={styles.editGrid}>
                    <select
                      value={editingTask.priority}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          priority: e.target.value,
                        })
                      }
                      style={styles.input}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>

                    <select
                      value={editingTask.status}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          status: e.target.value,
                        })
                      }
                      style={styles.input}
                    >
                      <option value="todo">Todo</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>

                    {isAdminOrManager() && members.length > 0 && (
                      <select
                        value={editingTask.assigned_to || ''}
                        onChange={(e) =>
                          setEditingTask({
                            ...editingTask,
                            assigned_to: e.target.value || null,
                          })
                        }
                        style={styles.input}
                      >
                        <option value="">Unassigned</option>
                        <option value={user.id}>You</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.full_name || 'Member'}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div style={styles.row}>
                    <button
                      style={styles.primaryBtn}
                      onClick={() => handleUpdateTask(task.id, editingTask)}
                    >
                      Save Changes
                    </button>
                    <button
                      style={styles.secondaryBtn}
                      onClick={() => setEditingTask(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={styles.taskHeader}>
                    <h4 style={styles.taskTitle}>{task.title}</h4>
                    <span style={styles.badge(task.priority)}>{task.priority}</span>
                  </div>

                  <p style={styles.desc}>
                    {task.description?.trim() || 'No description provided.'}
                  </p>

                  <div style={styles.metaRow}>
                    <span style={styles.status(task.status || 'todo')}>
                      {(task.status || 'todo').replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  {/* Show assignment info for Admin/Manager */}
                  {(isAdminOrManager() || task.assigned_to) && (
                    <div style={styles.metaInfoRow}>
                      <span style={styles.metaLabel}>
                        Assigned to: <strong>{getAssigneeName(task)}</strong>
                      </span>
                    </div>
                  )}

                  <div style={styles.row}>
                    {canEditTask(task) && (
                      <button
                        style={styles.secondaryBtn}
                        onClick={() => setEditingTask(task)}
                      >
                        Edit
                      </button>
                    )}
                    {canDeleteTask(task) && (
                      <button
                        style={styles.dangerBtn}
                        onClick={() => handleDeleteTask(task)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* ================= STYLES ================= */

const styles = {
  wrapper: {
    color: '#151827',
    fontFamily: 'Inter, sans-serif',
  },

  loader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#4f46e5',
    fontSize: '18px',
    minHeight: '120px',
    fontWeight: 600,
  },

  header: {
    marginBottom: 14,
  },

  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    color: '#13182b',
  },

  subtitle: {
    margin: '6px 0 0 0',
    color: '#5f667a',
    fontSize: 14,
  },

  createCard: {
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.8)',
    background: 'rgba(255,255,255,0.62)',
    boxShadow: '0 10px 24px rgba(17, 24, 39, 0.08)',
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
    color: '#171c2f',
  },

  sectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) repeat(3, 170px)',
    gap: 10,
    marginBottom: 12,
  },
  filterInput: {
    width: '100%',
    padding: '11px 12px',
    borderRadius: 10,
    border: '1px solid rgba(99,102,241,0.18)',
    background: 'rgba(255,255,255,0.86)',
    color: '#111827',
    outline: 'none',
  },
  filterSelect: {
    width: '100%',
    padding: '11px 12px',
    borderRadius: 10,
    border: '1px solid rgba(99,102,241,0.18)',
    background: 'rgba(255,255,255,0.86)',
    color: '#111827',
    outline: 'none',
  },

  countPill: {
    padding: '5px 10px',
    borderRadius: 999,
    background: 'rgba(99,102,241,0.14)',
    color: '#4338ca',
    fontSize: 12,
    fontWeight: 700,
  },

  formGrid: {
    marginTop: 12,
    display: 'grid',
    gap: 10,
    gridTemplateColumns: 'minmax(0, 1fr)',
  },

  createActions: {
    marginTop: 2,
    display: 'flex',
    justifyContent: 'flex-end',
  },

  input: {
    width: '100%',
    padding: '11px 12px',
    borderRadius: 10,
    border: '1px solid rgba(99,102,241,0.18)',
    background: 'rgba(255,255,255,0.86)',
    color: '#111827',
    outline: 'none',
  },

  textarea: {
    width: '100%',
    minHeight: 90,
    padding: '11px 12px',
    borderRadius: 10,
    border: '1px solid rgba(99,102,241,0.18)',
    background: 'rgba(255,255,255,0.86)',
    color: '#111827',
    outline: 'none',
    resize: 'vertical',
  },

  list: {
    display: 'grid',
    gap: 12,
  },

  taskCard: {
    padding: 14,
    borderRadius: 12,
    background: 'rgba(255,255,255,0.62)',
    border: '1px solid rgba(255,255,255,0.8)',
    boxShadow: '0 8px 20px rgba(17, 24, 39, 0.06)',
  },

  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  taskTitle: {
    margin: 0,
    color: '#13182b',
    fontSize: 16,
    fontWeight: 700,
  },

  desc: {
    color: '#596173',
    margin: '8px 0 10px',
    lineHeight: 1.55,
    fontSize: 14,
  },

  metaRow: {
    marginBottom: 8,
  },

  metaInfoRow: {
    display: 'flex',
    gap: 16,
    marginBottom: 10,
    flexWrap: 'wrap',
  },

  metaLabel: {
    fontSize: 12,
    color: '#6b7280',
  },

  editGrid: {
    display: 'grid',
    gap: 10,
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  },

  row: {
    display: 'flex',
    gap: 10,
    marginTop: 8,
    flexWrap: 'wrap',
  },

  primaryBtn: {
    padding: '10px 14px',
    background: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
    border: 'none',
    color: 'white',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
  },

  secondaryBtn: {
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.9)',
    border: '1px solid rgba(99,102,241,0.2)',
    color: '#1f2937',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
  },

  dangerBtn: {
    padding: '10px 14px',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
  },

  badge: (priority) => ({
    padding: '4px 10px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'capitalize',
    background:
      priority === 'high'
        ? '#ef444420'
        : priority === 'medium'
        ? '#f59e0b20'
        : '#22c55e20',
    color:
      priority === 'high'
        ? '#ef4444'
        : priority === 'medium'
        ? '#f59e0b'
        : '#22c55e',
  }),

  status: (status) => ({
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.4px',
    border: '1px solid rgba(0,0,0,0.08)',
    display: 'inline-flex',
    borderRadius: 999,
    padding: '4px 10px',
    background: 'rgba(255,255,255,0.7)',
    color:
      status === 'done'
        ? '#22c55e'
        : status === 'in_progress'
        ? '#f59e0b'
        : '#8b5cf6',
  }),

  emptyState: {
    borderRadius: 12,
    padding: '24px 16px',
    background: 'rgba(255,255,255,0.55)',
    border: '1px dashed rgba(99,102,241,0.35)',
    textAlign: 'center',
  },
  emptyTitle: {
    margin: 0,
    color: '#1f2937',
    fontSize: 18,
  },
  emptyText: {
    margin: '6px 0 0 0',
    color: '#6b7280',
    fontSize: 14,
  },
};

export default Tasks;