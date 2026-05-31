import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createTask, getTasks, updateTask } from '../services/taskService';
import useAuth from '../components/shared/hooks/useAuth';
import { useWorkspaceStore } from '../store/workspaceStore';

const COLUMNS = [
  { id: 'todo', title: 'To Do', color: '#f8fafc', accent: '#64748b' },
  { id: 'in_progress', title: 'In Progress', color: '#fefce8', accent: '#ca8a04' },
  { id: 'done', title: 'Done', color: '#f0fdf4', accent: '#15803d' },
];

const PRIORITY_LEVELS = {
  low: { label: 'Low', color: '#3b82f6', bgColor: '#dbeafe' },
  medium: { label: 'Medium', color: '#8b5cf6', bgColor: '#ede9fe' },
  high: { label: 'High', color: '#f97316', bgColor: '#ffedd5' },
  urgent: { label: 'Urgent', color: '#ef4444', bgColor: '#fee2e2' },
};

const Kanban = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragId, setDragId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [boardMessage, setBoardMessage] = useState('');

  const [newTaskData, setNewTaskData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  const addActivity = useWorkspaceStore((s) => s.addActivity);
  const getEnrichment = useWorkspaceStore((s) => s.getEnrichment);

  // Load Tasks
  const load = useCallback(async () => {
    setLoading(true);
    setBoardMessage('');

    if (!user?.id) {
      setTasks([]);
      setBoardMessage("Please log in to view your tasks.");
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await getTasks(user.id);
      if (error) {
        setBoardMessage(error.message || 'Failed to load tasks');
        setTasks([]);
      } else {
        setTasks(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
      setBoardMessage('Something went wrong while loading tasks.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredTasks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tasks.filter((task) => {
      const title = (task.title ?? '').toLowerCase();
      const desc = (task.description ?? '').toLowerCase();
      return (
        (!q || title.includes(q) || desc.includes(q)) &&
        (filterPriority === 'all' || (task.priority || 'medium') === filterPriority)
      );
    });
  }, [tasks, searchTerm, filterPriority]);

  const onDrop = async (status) => {
    if (dragId == null) return;
    const task = tasks.find((t) => t.id === dragId);
    if (!task || task.status === status) return;

    const { data, error } = await updateTask(dragId, { status });
    if (!error && data?.[0]) {
      setTasks(prev => prev.map(t => t.id === dragId ? data[0] : t));
      addActivity(`Moved "${task.title}" to ${status.replace('_', ' ')}`);
    } else if (error) {
      setBoardMessage(error.message || 'Failed to move task');
    }
    setDragId(null);
  };

  const handleCreateTask = async () => {
    if (!newTaskData.title.trim() || !user?.id) return;

    setIsSavingTask(true);
    const { data, error } = await createTask({
      title: newTaskData.title,
      description: newTaskData.description,
      priority: newTaskData.priority,
      status: 'todo',
      dueDate: newTaskData.dueDate || null,
      user_id: user.id,
    });

    if (!error && data?.[0]) {
      setTasks(prev => [data[0], ...prev]);
      addActivity(`Created task "${newTaskData.title}"`);
      setShowCreateModal(false);
      setNewTaskData({ title: '', description: '', priority: 'medium', dueDate: '' });
    } else {
      setBoardMessage(error?.message || 'Failed to create task');
    }
    setIsSavingTask(false);
  };

  const handleUpdateTask = async (updates) => {
    if (!selectedTask) return;
    const { data, error } = await updateTask(selectedTask.id, updates);
    if (!error && data?.[0]) {
      setTasks(prev => prev.map(t => t.id === selectedTask.id ? data[0] : t));
      setSelectedTask(data[0]);
    }
  };

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

  const daysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    return Math.ceil((new Date(dueDate) - new Date()) / (86400000));
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>⏳</div>
          <h3 style={{ color: '#1e2937' }}>Loading your board...</h3>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', padding: 'clamp(16px, 3vw, 32px)', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 'clamp(28px, 5vw, 36px)', fontWeight: 800, color: '#1e2937' }}>
            Digital Task Organization
          </h1>
          <p style={{ margin: '8px 0 0', color: '#64748b' }}>
            {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            padding: '14px 28px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: 'white',
            border: 'none',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)',
          }}
        >
          + New Task
        </button>
      </div>

      {boardMessage && <div style={{ padding: 12, background: '#fee2e2', color: '#b91c1c', borderRadius: 8, marginBottom: 20 }}>{boardMessage}</div>}

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, minWidth: 250, padding: '14px 16px', borderRadius: 12, border: '1px solid #e2e8f0' }}
        />
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}
          style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid #e2e8f0' }}>
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      {/* Kanban Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
        {COLUMNS.map(col => (
          <div key={col.id} style={{ background: col.color, borderRadius: 16, padding: 20, minHeight: 520 }}
            onDragOver={e => e.preventDefault()} onDrop={() => onDrop(col.id)}>
            
            <h2 style={{ margin: '0 0 8px', color: col.accent, fontWeight: 700, textTransform: 'uppercase', fontSize: 15 }}>
              {col.title}
            </h2>
            <span style={{ background: 'rgba(0,0,0,0.06)', padding: '4px 12px', borderRadius: 999, fontSize: 13 }}>
              {filteredTasks.filter(t => (t.status || 'todo') === col.id).length}
            </span>

            <div style={{ marginTop: 20 }}>
              {filteredTasks.filter(t => (t.status || 'todo') === col.id).map(task => {
                const priority = PRIORITY_LEVELS[task.priority || 'medium'];
                const overdue = isOverdue(task.dueDate);
                return (
                  <div key={task.id} draggable onDragStart={() => setDragId(task.id)} onDragEnd={() => setDragId(null)}
                    onClick={() => { setSelectedTask(task); setShowDetailModal(true); }}
                    style={{
                      background: '#fff',
                      padding: 16,
                      borderRadius: 12,
                      marginBottom: 12,
                      borderLeft: `5px solid ${priority.color}`,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                      cursor: 'grab'
                    }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>{task.title}</div>
                    {task.description && <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 10 }}>{task.description}</p>}
                    
                    <div style={{ display: 'inline-block', padding: '4px 10px', background: priority.bgColor, color: priority.color, borderRadius: 6, fontSize: 12, fontWeight: 600 }}>
                      {priority.label}
                    </div>

                    {task.dueDate && (
                      <div style={{ marginTop: 10, fontSize: 13, color: overdue ? '#ef4444' : '#64748b' }}>
                        {overdue ? '🔴 Overdue' : `Due in ${daysUntilDue(task.dueDate)} days`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ==================== CREATE TASK MODAL ==================== */}
      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowCreateModal(false)}>
          <div style={{ background: '#fff', padding: 28, borderRadius: 16, width: '90%', maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 20px', fontSize: 24 }}>Create New Task</h2>

            <input type="text" placeholder="Task Title" value={newTaskData.title} onChange={e => setNewTaskData({...newTaskData, title: e.target.value})}
              style={{ width: '100%', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 16, fontSize: 16 }} />

            <textarea placeholder="Description (optional)" value={newTaskData.description} onChange={e => setNewTaskData({...newTaskData, description: e.target.value})}
              style={{ width: '100%', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', minHeight: 100, marginBottom: 16 }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Priority</label>
                <select value={newTaskData.priority} onChange={e => setNewTaskData({...newTaskData, priority: e.target.value})} style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Due Date</label>
                <input type="date" value={newTaskData.dueDate} onChange={e => setNewTaskData({...newTaskData, dueDate: e.target.value})}
                  style={{ width: '100%', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }} />
              </div>
            </div>

            <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowCreateModal(false)} style={{ padding: '12px 24px', borderRadius: 10 }}>Cancel</button>
              <button onClick={handleCreateTask} disabled={isSavingTask} style={{ padding: '12px 28px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 10, fontWeight: 600 }}>
                {isSavingTask ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal - You can expand later if needed */}
      {showDetailModal && selectedTask && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowDetailModal(false)}>
          <div style={{ background: '#fff', padding: 28, borderRadius: 16, width: '90%', maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <h2>{selectedTask.title}</h2>
            <p style={{ color: '#64748b', margin: '12px 0' }}>{selectedTask.description}</p>
            <button onClick={() => setShowDetailModal(false)} style={{ marginTop: 20, padding: '12px 24px', background: '#6366f1', color: 'white', border: 'none', borderRadius: 10 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Kanban;