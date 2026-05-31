import React, { useState, useEffect, useCallback, useMemo } from 'react';
import useAuth from '../components/shared/hooks/useAuth';
import Calendar from "./Calendar";
import Tasks from '../components/common/Tasks';
import { createTask, getTasks } from '../services/taskService';
import { useWorkspaceStore } from '../store/workspaceStore';

// Custom hook for greeting
const useGreeting = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  const greeting = useMemo(() => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }, [currentTime]);
  
  return { currentTime, greeting };
};

const Dashboard = ({ onNavigate = () => {} }) => {
  const { user, signOut, role, isAdmin, isManager } = useAuth();
  const { currentTime, greeting } = useGreeting();
  
  // Store selectors
  const projects = useWorkspaceStore((s) => s.projects);
  const pendingInvites = useWorkspaceStore((s) => s.pendingInvites);
  const tasks = useWorkspaceStore((s) => s.tasks); // Get tasks from store
  const addProject = useWorkspaceStore((s) => s.addProject);
  const addPendingInvite = useWorkspaceStore((s) => s.addPendingInvite);
  const addActivity = useWorkspaceStore((s) => s.addActivity);
  const addNotification = useWorkspaceStore((s) => s.addNotification);
  const setTasks = useWorkspaceStore((s) => s.setTasks); // Add setTasks to store

  // State management
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [tasksRefreshKey, setTasksRefreshKey] = useState(0);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    activeProjects: 0,
    teamMembers: 0,
    completionRate: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [modal, setModal] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard'); // Track current view

  // Helper functions
  const formatStatus = useCallback((status) => {
    const statusMap = {
      done: 'Done',
      in_progress: 'In Progress',
      todo: 'To Do',
    };
    return statusMap[status] || 'To Do';
  }, []);

  const formatPriority = useCallback((priority) => {
    return (priority || 'medium').charAt(0).toUpperCase() + (priority || 'medium').slice(1);
  }, []);

  const showMessage = useCallback((type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 5000);
  }, []);

  // Data fetching
  const refreshDashboardData = useCallback(async () => {
    if (!user?.id) {
      setStats(prev => ({ ...prev, totalTasks: 0, completedTasks: 0, completionRate: 0 }));
      setRecentTasks([]);
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await getTasks(user.id, role);
      
      if (error) {
        showMessage('error', error.message || 'Failed to load dashboard data');
        return;
      }
      
      const tasksList = Array.isArray(data) ? data : [];
      
      // Update tasks in store
      if (setTasks) {
        setTasks(tasksList);
      }
      
      const completed = tasksList.filter(t => (t.status || 'todo') === 'done').length;
      const completionRate = tasksList.length > 0 ? Math.round((completed / tasksList.length) * 100) : 0;
      
      setStats({
        totalTasks: tasksList.length,
        completedTasks: completed,
        activeProjects: projects.length,
        teamMembers: pendingInvites.length,
        completionRate,
      });
      
      setRecentTasks(
        tasksList.slice(0, 5).map(t => ({
          id: t.id,
          title: t.title?.trim() || 'Untitled task',
          status: formatStatus(t.status),
          priority: formatPriority(t.priority),
        }))
      );
    } catch (err) {
      console.error('Dashboard refresh error:', err);
      showMessage('error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, [user?.id, role, projects.length, pendingInvites.length, formatStatus, formatPriority, showMessage, setTasks]);

  useEffect(() => {
    refreshDashboardData();
  }, [refreshDashboardData, tasksRefreshKey]);

  useEffect(() => {
    setStats(prev => ({
      ...prev,
      activeProjects: projects.length,
      teamMembers: pendingInvites.length,
    }));
  }, [projects.length, pendingInvites.length]);

  // Handlers
  const handleCreateTask = async () => {
    const title = newTaskTitle.trim();
    if (!title || !user?.id) return;
    
    setIsCreating(true);
    
    try {
      const { data, error } = await createTask({
        title,
        description: '',
        priority: 'medium',
        status: 'todo',
        user_id: user.id,
        created_by: user.id,
      });
      
      if (error) {
        showMessage('error', error.message || 'Failed to create task');
        return;
      }
      
      if (data?.[0]) {
        addActivity(`Created task "${title}"`);
        addNotification('Task Created', title, 'success');
        showMessage('success', 'Task created successfully');
      }
      
      setNewTaskTitle('');
      setShowCreateTask(false);
      setTasksRefreshKey(prev => prev + 1);
    } catch (err) {
      showMessage('error', 'Failed to create task');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateProject = () => {
    const name = projectName.trim();
    if (!name) {
      showMessage('error', 'Please enter a project name');
      return;
    }
    
    addProject(name);
    addActivity(`Created project "${name}"`);
    addNotification('Project Added', `"${name}" has been created`, 'info');
    setProjectName('');
    setModal(null);
    showMessage('success', `Project "${name}" created`);
  };

  const handleInviteMember = () => {
    const email = inviteEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      showMessage('error', 'Please enter a valid email address');
      return;
    }
    
    addPendingInvite(email);
    addActivity(`Invited ${email} to join`);
    addNotification('Invite Sent', `${email} has been invited`, 'info');
    setInviteEmail('');
    setModal(null);
    showMessage('success', `Invitation sent to ${email}`);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (onNavigate) {
      onNavigate(view);
    }
  };

  const statCards = useMemo(() => [
    { 
      label: 'Total Tasks', 
      value: stats.totalTasks, 
      icon: '📋',
      color: '#8b5cf6',
      onClick: () => handleViewChange('kanban')
    },
    { 
      label: 'Completion Rate', 
      value: `${stats.completionRate}%`, 
      icon: '✅',
      color: '#10b981',
    },
    { 
      label: 'Active Projects', 
      value: stats.activeProjects, 
      icon: '🚀',
      color: '#f59e0b',
      onClick: () => setModal('project')
    },
    { 
      label: 'Team Members', 
      value: stats.teamMembers, 
      icon: '👥',
      color: '#ec4899',
      onClick: () => setModal('invite')
    },
  ], [stats, onNavigate]);

  // Render different views based on currentView
  const renderContent = () => {
    switch(currentView) {
      case 'calendar':
        return (
          <div className="full-view-container">
            <div className="view-header">
              <button onClick={() => handleViewChange('dashboard')} className="back-button">
                ← Back to Dashboard
              </button>
              <h2>Calendar View</h2>
            </div>
            <Calendar 
              tasks={tasks} 
              onTaskUpdate={(updatedTasks) => {
                if (setTasks) setTasks(updatedTasks);
                setTasksRefreshKey(prev => prev + 1);
              }}
            />
          </div>
        );
      case 'kanban':
        return (
          <div className="full-view-container">
            <div className="view-header">
              <button onClick={() => handleViewChange('dashboard')} className="back-button">
                ← Back to Dashboard
              </button>
              <h2>All Tasks</h2>
            </div>
            <Tasks 
              key={tasksRefreshKey} 
              showAllTasks={true}
              onTaskUpdate={() => setTasksRefreshKey(prev => prev + 1)}
            />
          </div>
        );
      case 'analytics':
        return (
          <div className="full-view-container">
            <div className="view-header">
              <button onClick={() => handleViewChange('dashboard')} className="back-button">
                ← Back to Dashboard
              </button>
              <h2>Analytics & Reports</h2>
            </div>
            {/* Add your Analytics component here */}
            <div className="analytics-placeholder">
              <p>Analytics dashboard coming soon...</p>
            </div>
          </div>
        );
      default:
        return renderDashboard();
    }
  };

  const renderDashboard = () => (
    <>
      {/* Banner */}
      {banner.text && (
        <div className={`banner banner-${banner.type}`}>
          <span className="banner-icon">{banner.type === 'error' ? '⚠️' : '✅'}</span>
          <span className="banner-text">{banner.text}</span>
          <button onClick={() => setBanner({ type: '', text: '' })} className="banner-close">✕</button>
        </div>
      )}

      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="greeting-section">
            <span className="wave-emoji">👋</span>
            <span className="greeting-text">{greeting},</span>
          </div>
          <h1 className="user-name">{user?.email?.split('@')[0] || 'Team Member'}</h1>
          <p className="date-time">
            {currentTime.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })} • {currentTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </p>
          {(isAdmin?.() || isManager?.()) && (
            <span className="role-badge">
              {isAdmin?.() ? '👑 Administrator' : '📋 Manager'}
            </span>
          )}
        </div>
        
        <div className="header-right">
          <button
            onClick={() => setShowCreateTask(!showCreateTask)}
            className="btn-secondary"
          >
            <span className="btn-icon">+</span>
            {showCreateTask ? 'Cancel' : 'New Task'}
          </button>
          
        </div>
      </div>

      {/* Quick Create Task */}
      {showCreateTask && (
        <div className="create-task-card">
          <div className="card-header">
            <span className="header-icon">✨</span>
            <h3>Create New Task</h3>
          </div>
          <div className="create-task-form">
            <input
              type="text"
              placeholder="What needs to be done?..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTask()}
              className="task-input"
              autoFocus
            />
            <button
              onClick={handleCreateTask}
              disabled={!newTaskTitle.trim() || isCreating}
              className="btn-primary"
            >
              {isCreating ? 'Creating...' : 'Create Task →'}
            </button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid">
        {statCards.map((card, index) => (
          <div
            key={card.label}
            onClick={card.onClick}
            className={`stat-card ${card.onClick ? 'clickable' : ''}`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="stat-card-content">
              <span className="stat-icon">{card.icon}</span>
              <div className="stat-info">
                <p className="stat-value">{card.value}</p>
                <p className="stat-label">{card.label}</p>
              </div>
            </div>
            <div className="stat-card-glow" style={{ background: `linear-gradient(135deg, ${card.color}20, ${card.color}05)` }}></div>
          </div>
        ))}
      </div>

      {/* Progress Section */}
      <div className="progress-card">
        <div className="progress-header">
          <div className="progress-title">
            <span className="progress-icon">📊</span>
            <div>
              <h3>Overall Progress</h3>
              <p>{stats.completedTasks} of {stats.totalTasks} tasks completed</p>
            </div>
          </div>
          <span className="progress-percentage">{stats.completionRate}%</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${stats.completionRate}%` }}></div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="main-grid">
        {/* Tasks Section */}
        <div className="tasks-panel">
          <div className="panel-header">
            <div>
              <h2>
                {isAdmin?.() ? '📌 Workspace Tasks' : isManager?.() ? '👥 Team Tasks' : '📝 Your Tasks'}
              </h2>
              <p>Manage and track your daily tasks</p>
            </div>
            <button onClick={() => handleViewChange('kanban')} className="link-button">
              View All Tasks →
            </button>
          </div>
          <div className="tasks-container">
            <Tasks 
              key={tasksRefreshKey}
              limit={5}
              onTaskUpdate={() => setTasksRefreshKey(prev => prev + 1)}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="sidebar">
          {/* Recent Activity */}
          <div className="sidebar-card">
            <div className="card-header">
              <span className="header-icon">🔄</span>
              <h3>Recent Activity</h3>
            </div>
            <div className="recent-list">
              {recentTasks.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">📭</span>
                  <p>No recent tasks</p>
                  <button onClick={() => setShowCreateTask(true)} className="empty-button">
                    Create your first task
                  </button>
                </div>
              ) : (
                recentTasks.map((task, index) => (
                  <div key={task.id} className="recent-item" style={{ animationDelay: `${index * 50}ms` }}>
                    <div className="recent-item-header">
                      <h4>{task.title}</h4>
                      <span className={`status-badge status-${task.status.toLowerCase().replace(' ', '-')}`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="recent-item-meta">
                      <span>⚡ {task.priority}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="sidebar-card">
            <div className="card-header">
              <span className="header-icon">⚡</span>
              <h3>Quick Actions</h3>
            </div>
            <p className="quick-actions-text">Manage your workspace efficiently</p>
            <div className="quick-actions-grid">
              <button onClick={() => setModal('project')} className="action-button">
                <span>📁</span> New Project
              </button>
              <button onClick={() => setModal('invite')} className="action-button">
                <span>👋</span> Invite
              </button>
              <button onClick={() => handleViewChange('calendar')} className="action-button">
                <span>📅</span> Calendar
              </button>
              <button onClick={() => handleViewChange('analytics')} className="action-button">
                <span>📈</span> Reports
              </button>
            </div>
          </div>

          {/* Motivation Quote */}
          <div className="quote-card">
            <span className="quote-icon">💡</span>
            <p className="quote-text">"The secret of getting ahead is getting started."</p>
            <p className="quote-author">— Mark Twain</p>
          </div>
        </div>
      </div>
    </>
  );

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="animated-bg">
        <div className="bg-blob bg-blob-1"></div>
        <div className="bg-blob bg-blob-2"></div>
        <div className="bg-blob bg-blob-3"></div>
      </div>

      <div className="dashboard-content">
        {renderContent()}
      </div>

      {/* Modals */}
      {modal === 'project' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <span>📁</span>
                <h3>Create Project</h3>
              </div>
              <button onClick={() => setModal(null)} className="modal-close">✕</button>
            </div>
            <div className="modal-body">
              <p>Give your project a meaningful name to get started.</p>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Website Redesign, Mobile App"
                className="modal-input"
                onKeyPress={(e) => e.key === 'Enter' && handleCreateProject()}
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button onClick={() => setModal(null)} className="modal-cancel">Cancel</button>
              <button onClick={handleCreateProject} className="modal-submit">Create Project</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'invite' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <span>👋</span>
                <h3>Invite Team Member</h3>
              </div>
              <button onClick={() => setModal(null)} className="modal-close">✕</button>
            </div>
            <div className="modal-body">
              <p>Invite colleagues to collaborate on projects.</p>
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="modal-input"
                onKeyPress={(e) => e.key === 'Enter' && handleInviteMember()}
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button onClick={() => setModal(null)} className="modal-cancel">Cancel</button>
              <button onClick={handleInviteMember} className="modal-submit">Send Invite</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .dashboard-container {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          overflow-x: hidden;
        }

        .animated-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: -1;
          pointer-events: none;
        }

        .bg-blob {
          position: absolute;
          border-radius: 50%;
          opacity: 0.3;
          mix-blend-mode: multiply;
        }

        .bg-blob-1 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          top: -50px;
          right: -50px;
          animation: blob-animation 8s infinite;
        }

        .bg-blob-2 {
          width: 200px;
          height: 200px;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          bottom: 50px;
          left: 50px;
          animation: blob-animation 7s infinite reverse;
        }

        .bg-blob-3 {
          width: 250px;
          height: 250px;
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          top: 50%;
          left: 50%;
          animation: blob-animation 9s infinite;
        }

        @keyframes blob-animation {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -50px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(50px, 50px) scale(1.05); }
        }

        .dashboard-content {
          position: relative;
          z-index: 1;
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
        }

        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-top: 4px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .banner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          margin-bottom: 20px;
          border-radius: 8px;
          animation: slide-down 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .banner-success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .banner-error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        .banner-close {
          margin-left: auto;
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          opacity: 0.7;
          transition: opacity 0.2s;
        }

        .banner-close:hover {
          opacity: 1;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 40px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .header-left {
          flex: 1;
          min-width: 300px;
        }

        .greeting-section {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .wave-emoji {
          font-size: 28px;
          animation: wave 0.5s ease-in-out;
        }

        @keyframes wave {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(14deg); }
          20% { transform: rotate(-8deg); }
          30% { transform: rotate(14deg); }
          40% { transform: rotate(-4deg); }
          50% { transform: rotate(10deg); }
          60% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }

        .greeting-text {
          font-size: 18px;
          font-weight: 600;
          color: #667eea;
        }

        .user-name {
          font-size: 32px;
          font-weight: 700;
          color: #1a1a2e;
          margin: 0 0 8px 0;
          text-transform: capitalize;
        }

        .date-time {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .role-badge {
          display: inline-block;
          margin-top: 12px;
          padding: 6px 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .header-right {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .btn-secondary, .btn-danger, .btn-primary {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-secondary {
          background: white;
          color: #667eea;
          border: 2px solid #667eea;
        }

        .btn-secondary:hover {
          background: #667eea;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
        }

        .btn-danger {
          background: #f5576c;
          color: white;
        }

        .btn-danger:hover {
          background: #f23e4f;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(245, 87, 108, 0.3);
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .btn-icon {
          font-size: 18px;
        }

        .create-task-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 30px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          animation: slide-down 0.3s ease;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .header-icon {
          font-size: 24px;
        }

        .create-task-card h3 {
          margin: 0;
          font-size: 18px;
          color: #1a1a2e;
        }

        .create-task-form {
          display: flex;
          gap: 12px;
        }

        .task-input {
          flex: 1;
          padding: 12px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .task-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          position: relative;
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          transition: all 0.3s ease;
          animation: fade-in 0.5s ease;
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .stat-card.clickable {
          cursor: pointer;
        }

        .stat-card.clickable:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
        }

        .stat-card-content {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .stat-icon {
          font-size: 32px;
          line-height: 1;
        }

        .stat-info {
          flex: 1;
        }

        .stat-value {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          color: #1a1a2e;
        }

        .stat-label {
          margin: 4px 0 0 0;
          font-size: 13px;
          color: #666;
          font-weight: 500;
        }

        .stat-card-glow {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          z-index: 1;
          opacity: 0.5;
          filter: blur(30px);
        }

        .progress-card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 30px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .progress-title {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .progress-icon {
          font-size: 24px;
          line-height: 1;
        }

        .progress-title h3 {
          margin: 0;
          font-size: 18px;
          color: #1a1a2e;
        }

        .progress-title p {
          margin: 4px 0 0 0;
          font-size: 13px;
          color: #666;
        }

        .progress-percentage {
          font-size: 24px;
          font-weight: 700;
          color: #10b981;
        }

        .progress-bar-container {
          width: 100%;
          height: 8px;
          background: #e2e8f0;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
          transition: width 0.5s ease;
          border-radius: 4px;
        }

        .main-grid {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 24px;
          margin-bottom: 30px;
        }

        @media (max-width: 1024px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
        }

        .tasks-panel {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
          gap: 16px;
        }

        .panel-header h2 {
          margin: 0;
          font-size: 20px;
          color: #1a1a2e;
        }

        .panel-header p {
          margin: 4px 0 0 0;
          font-size: 13px;
          color: #666;
        }

        .link-button {
          padding: 8px 16px;
          background: transparent;
          color: #667eea;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .link-button:hover {
          background: #f0f4ff;
          transform: translateX(2px);
        }

        .tasks-container {
          min-height: 200px;
        }

        .sidebar {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .sidebar-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .sidebar-card h3 {
          margin: 0;
          font-size: 16px;
          color: #1a1a2e;
        }

        .recent-list {
          margin-top: 16px;
        }

        .recent-item {
          padding: 12px 0;
          border-bottom: 1px solid #e2e8f0;
          animation: fade-in 0.3s ease;
        }

        .recent-item:last-child {
          border-bottom: none;
        }

        .recent-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          gap: 12px;
        }

        .recent-item-header h4 {
          margin: 0;
          font-size: 14px;
          color: #1a1a2e;
          font-weight: 600;
          flex: 1;
          word-break: break-word;
        }

        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          background: #e2e8f0;
          color: #666;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
        }

        .status-done {
          background: #d4edda;
          color: #155724;
        }

        .status-in-progress {
          background: #fff3cd;
          color: #856404;
        }

        .status-to-do {
          background: #e7e7ff;
          color: #4040ff;
        }

        .recent-item-meta {
          display: flex;
          gap: 12px;
          font-size: 12px;
          color: #999;
        }

        .empty-state {
          text-align: center;
          padding: 40px 20px;
        }

        .empty-icon {
          display: block;
          font-size: 40px;
          margin-bottom: 12px;
        }

        .empty-title {
          margin: 0 0 8px 0;
          font-size: 16px;
          color: #1a1a2e;
          font-weight: 600;
        }

        .empty-text {
          margin: 0 0 16px 0;
          font-size: 13px;
          color: #999;
        }

        .empty-button {
          padding: 8px 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .empty-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }

        .quick-actions-text {
          margin: 0 0 16px 0;
          font-size: 13px;
          color: #666;
        }

        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .action-button {
          padding: 12px;
          background: #f8f9fa;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #1a1a2e;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
        }

        .action-button:hover {
          border-color: #667eea;
          background: #f0f4ff;
          transform: translateY(-2px);
        }

        .action-button span {
          font-size: 20px;
        }

        .quote-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          padding: 20px;
          color: white;
          text-align: center;
        }

        .quote-icon {
          display: block;
          font-size: 32px;
          margin-bottom: 12px;
        }

        .quote-text {
          margin: 0 0 12px 0;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.6;
          font-style: italic;
        }

        .quote-author {
          margin: 0;
          font-size: 12px;
          opacity: 0.9;
          font-weight: 600;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fade-in 0.2s ease;
        }

        .modal {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          max-width: 500px;
          width: 90%;
          animation: slide-down 0.3s ease;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px;
          border-bottom: 1px solid #e2e8f0;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .modal-title span {
          font-size: 24px;
        }

        .modal-title h3 {
          margin: 0;
          font-size: 18px;
          color: #1a1a2e;
        }

        .modal-close {
          background: none;
          border: none;
          font-size: 24px;
          color: #999;
          cursor: pointer;
          transition: color 0.2s;
        }

        .modal-close:hover {
          color: #1a1a2e;
        }

        .modal-body {
          padding: 24px;
        }

        .modal-body p {
          margin: 0 0 16px 0;
          color: #666;
          font-size: 14px;
        }

        .modal-input {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          box-sizing: border-box;
          transition: all 0.3s ease;
        }

        .modal-input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .modal-footer {
          display: flex;
          gap: 12px;
          padding: 24px;
          border-top: 1px solid #e2e8f0;
        }

        .modal-cancel {
          flex: 1;
          padding: 12px;
          background: #f8f9fa;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          color: #1a1a2e;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .modal-cancel:hover {
          background: #e2e8f0;
        }

        .modal-submit {
          flex: 1;
          padding: 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .modal-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
        }

        /* Additional styles for full view */
        .full-view-container {
          background: white;
          border-radius: 20px;
          padding: 24px;
          min-height: 600px;
          width: 100%;
          max-width: 100%;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .full-view-container > div:not(.view-header) {
          flex: 1;
          min-height: 400px;
          overflow-y: auto;
        }
        
        .view-header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 2px solid #e2e8f0;
          flex-wrap: wrap;
        }

        .back-button {
          padding: 8px 16px;
          background: #f1f5f9;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .back-button:hover {
          background: #e2e8f0;
          transform: translateX(-2px);
        }
        
        .view-header h2 {
          margin: 0;
          color: #1a1a2e;
          flex: 1;
          min-width: 200px;
        }
        
        .analytics-placeholder {
          text-align: center;
          padding: 60px 20px;
          color: #6b7280;
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
          }

          .header-right {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .main-grid {
            grid-template-columns: 1fr;
          }

          .user-name {
            font-size: 24px;
          }

          .modal {
            width: 95%;
          }

          .dashboard-content {
            padding: 12px;
          }

          .create-task-form {
            flex-direction: column;
          }

          .panel-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .stat-card {
            padding: 16px;
          }

          .stat-value {
            font-size: 22px;
          }

          .user-name {
            font-size: 20px;
          }

          .quick-actions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;