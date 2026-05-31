import React, { useState, useEffect, useCallback } from "react";
import { getTasks } from "../services/taskService";
import useAuth from "../components/shared/hooks/useAuth";

const AllTasks = () => {
  const { user, role } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const loadTasks = useCallback(async () => {
    if (!user?.id) {
      setTasks([]);
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await getTasks(user.id, role);
      if (error) {
        console.error('Error loading tasks:', error);
      } else {
        setTasks(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id, role]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'done': return '#10b981';
      case 'in_progress': return '#f59e0b';
      default: return '#8b5cf6';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#8b5cf6';
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === "all") return true;
    if (filter === "completed") return task.status === "done";
    if (filter === "pending") return task.status !== "done";
    return true;
  }).filter(task => 
    task.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>All Tasks</h1>
        <p style={styles.subtitle}>Manage and track all your tasks in one place</p>
      </div>

      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
        
        <div style={styles.filters}>
          <button
            onClick={() => setFilter("all")}
            style={{...styles.filterBtn, ...(filter === "all" ? styles.activeFilter : {})}}
          >
            All ({tasks.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            style={{...styles.filterBtn, ...(filter === "pending" ? styles.activeFilter : {})}}
          >
            Pending ({tasks.filter(t => t.status !== "done").length})
          </button>
          <button
            onClick={() => setFilter("completed")}
            style={{...styles.filterBtn, ...(filter === "completed" ? styles.activeFilter : {})}}
          >
            Completed ({tasks.filter(t => t.status === "done").length})
          </button>
        </div>
      </div>

      <div style={styles.tasksList}>
        {filteredTasks.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>📭</span>
            <p>No tasks found</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} style={styles.taskCard}>
              <div style={styles.taskHeader}>
                <h3 style={styles.taskTitle}>{task.title}</h3>
                <div style={styles.taskBadges}>
                  <span style={{...styles.badge, background: getStatusColor(task.status)}}>
                    {task.status || 'todo'}
                  </span>
                  <span style={{...styles.badge, background: getPriorityColor(task.priority)}}>
                    {task.priority || 'medium'}
                  </span>
                </div>
              </div>
              {task.description && (
                <p style={styles.taskDescription}>{task.description}</p>
              )}
              {task.due_date && (
                <div style={styles.taskMeta}>
                  <span>📅 Due: {new Date(task.due_date).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    background: 'white',
    borderRadius: '20px',
    minHeight: 'calc(100vh - 48px)',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px',
    gap: '20px',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #f3f4f6',
    borderTop: '4px solid #8b5cf6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a1a2e',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  controls: {
    marginBottom: '24px',
  },
  searchInput: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '14px',
    marginBottom: '16px',
    boxSizing: 'border-box',
  },
  filters: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '8px 16px',
    background: '#f3f4f6',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  activeFilter: {
    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    color: 'white',
  },
  tasksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  taskCard: {
    padding: '20px',
    background: '#f9fafb',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    transition: 'all 0.2s',
  },
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  taskTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a2e',
    margin: 0,
  },
  taskBadges: {
    display: 'flex',
    gap: '8px',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '500',
    color: 'white',
  },
  taskDescription: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 12px 0',
  },
  taskMeta: {
    fontSize: '12px',
    color: '#8b5cf6',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  emptyIcon: {
    fontSize: '64px',
    display: 'block',
    marginBottom: '16px',
  },
};

export default AllTasks;