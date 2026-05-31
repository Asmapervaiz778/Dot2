import React, { useState, useEffect } from "react";

const Home = ({ onStart }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeUsers, setActiveUsers] = useState(47);
  const [tasks, setTasks] = useState([
    { id: 1, title: "Team Sync", date: "2026-05-20", time: "09:00", completed: false, priority: "high" },
    { id: 2, title: "Sprint Planning", date: "2026-05-20", time: "10:30", completed: false, priority: "high" },
    { id: 3, title: "Design Review", date: "2026-05-20", time: "11:00", completed: true, priority: "medium" },
    { id: 4, title: "Code Review", date: "2026-05-21", time: "11:00", completed: false, priority: "medium" },
    { id: 5, title: "Client Call", date: "2026-05-21", time: "14:00", completed: false, priority: "high" },
    { id: 6, title: "Documentation", date: "2026-05-22", time: "13:00", completed: false, priority: "low" },
    { id: 7, title: "Deployment", date: "2026-05-22", time: "15:00", completed: false, priority: "high" },
    { id: 8, title: "Team Retro", date: "2026-05-23", time: "11:00", completed: false, priority: "medium" },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDate, setNewTaskDate] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");
  const [showAddTask, setShowAddTask] = useState(false);
  const [reviews, setReviews] = useState([
    { id: 1, name: "Sarah Johnson", role: "Product Manager", rating: 5, comment: "Dot has transformed how our team works! The interface is intuitive and powerful.", avatar: "SJ", date: "2 days ago" },
    { id: 2, name: "Michael Chen", role: "Tech Lead", rating: 5, comment: "Best productivity tool I've ever used. The calendar integration is seamless.", avatar: "MC", date: "5 days ago" },
    { id: 3, name: "Emily Rodriguez", role: "CEO", rating: 4, comment: "Our team productivity increased by 40% since switching to Dot.", avatar: "ER", date: "1 week ago" },
  ]);

  // Real-time clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      // Simulate active users changing
      setActiveUsers(prev => {
        const change = Math.floor(Math.random() * 5) - 2;
        return Math.max(12, Math.min(89, prev + change));
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Get current week days
  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const weekDays = getWeekDays();

  // Format date to YYYY-MM-DD
  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Get tasks for a specific date
  const getTasksForDate = (date) => {
    const dateStr = formatDate(date);
    return tasks.filter(task => task.date === dateStr);
  };

  // Toggle task completion
  const toggleTask = (taskId) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  // Add new task
  const addTask = () => {
    if (newTaskTitle && newTaskDate) {
      const newId = Math.max(...tasks.map(t => t.id), 0) + 1;
      setTasks([...tasks, {
        id: newId,
        title: newTaskTitle,
        date: newTaskDate,
        time: newTaskTime || "12:00",
        completed: false,
        priority: newTaskPriority
      }]);
      setNewTaskTitle("");
      setNewTaskDate("");
      setNewTaskTime("");
      setShowAddTask(false);
    }
  };

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const highPriorityTasks = tasks.filter(t => t.priority === "high" && !t.completed).length;
  const todayTasks = getTasksForDate(new Date()).length;

  // Format time
  const formattedTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="home">
      <style>{styles}</style>

      {/* Background Pattern */}
      <div className="schedule-bg">
        <div className="grid-overlay"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Live Status Bar */}
        <div className="live-status">
          <div className="status-item">
            <span className="live-dot"></span>
            <span>Live Updates</span>
          </div>
          <div className="status-item">
            <span>🕐</span>
            <span>{formattedTime}</span>
          </div>
          <div className="status-item">
            <span>📅</span>
            <span>{formattedDate}</span>
          </div>
          <div className="status-item">
            <span>👥</span>
           
          </div>
        </div>

        {/* HERO SECTION */}
        <section className="hero">
          <div className="hero-content">
            <div className="hero-left">
              <div className="logo-header">
                <span className="logo-icon">📅</span>
                <span className="logo-text">Dot</span>
              </div>
              <div className="badge">
                🚀 Welcome back, Team!
                <span className="star-badge">⭐ 0/5</span>
              </div>
              <h1>
                Work smarter,
                <br />
                <span className="gradient-text">not harder</span>
              </h1>
              <p className="hero-description">
                Dot helps teams organize, collaborate, and deliver projects faster
                with a modern workflow system trusted by thousands of companies.
              </p>
              <div className="actions">
                <button className="btn primary" onClick={() => setShowAddTask(true)}>
                  + Add Task
                </button>
                <button className="btn secondary" onClick={onStart}>
                  Get Started
                </button>
              </div>
              <div className="trust-badge">
                <span>⭐ 0/5</span>
                <span>Trusted by teams</span>
                <span>🚀 99.9% uptime</span>
              </div>
            </div>

            <div className="hero-right">
              <div className="dashboard-mock">
                <div className="mock-header">
                  <div className="mock-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <span>Dashboard - Today's Overview</span>
                  <span className="live-badge">LIVE</span>
                </div>
                
                {/* Stats Cards */}
                <div className="stats-cards">
                  <div className="stat-card">
                    <div className="stat-value">{totalTasks}</div>
                    <div className="stat-label">Total Tasks</div>
                    <div className="stat-trend">↑ 12% this week</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{completionRate}%</div>
                    <div className="stat-label">Completion</div>
                    <div className="stat-trend">↑ {completionRate - 45}% from last month</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{highPriorityTasks}</div>
                    <div className="stat-label">High Priority</div>
                    <div className="stat-trend urgent">⚠️ Needs attention</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{todayTasks}</div>
                    <div className="stat-label">Today's Tasks</div>
                    <div className="stat-trend">{todayTasks === 0 ? "🎉 Free day!" : "📋 Plan your day"}</div>
                  </div>
                </div>

                {/* Mini Calendar */}
                <div className="mock-calendar">
                  {weekDays.map((day, i) => {
                    const tasksForDay = getTasksForDate(day);
                    const isToday = formatDate(day) === formatDate(new Date());
                    return (
                      <div key={i} className={`calendar-day ${isToday ? 'active' : ''}`}>
                        {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        <span>{tasksForDay.length} tasks</span>
                        {tasksForDay.length > 0 && <div className="task-dot"></div>}
                      </div>
                    );
                  })}
                </div>

                {/* Today's Tasks */}
                <div className="today-tasks">
                  <h4>Today's Schedule</h4>
                  {getTasksForDate(new Date()).map(task => (
                    <div key={task.id} className={`mock-card task-item ${task.completed ? 'completed' : ''}`}>
                      <input 
                        type="checkbox" 
                        checked={task.completed} 
                        onChange={() => toggleTask(task.id)}
                      />
                      <span className="task-time">{task.time}</span>
                      <span className="task-title">{task.title}</span>
                      <span className={`priority ${task.priority}`}>{task.priority}</span>
                    </div>
                  ))}
                  {getTasksForDate(new Date()).length === 0 && (
                    <div className="mock-card">No tasks for today 🎉</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">
          <div className="container">
            <div className="section-header">
              <h2>Powerful features to boost productivity</h2>
              <p>Everything you need to manage your work effectively</p>
            </div>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>Task Management</h3>
                <p>Organize, prioritize, and track tasks with ease. Set deadlines and never miss important work.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📊</div>
                <h3>Real-time Analytics</h3>
                <p>Track your progress with live statistics and insights about your team's performance.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🤝</div>
                <h3>Team Collaboration</h3>
                <p>Work together seamlessly with shared projects, tasks, and real-time updates.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🔔</div>
                <h3>Smart Notifications</h3>
                <p>Stay informed with intelligent alerts about deadlines, mentions, and updates.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats-section">
          <div className="stats-grid-large">
            <div className="stat-item-large">
              <span className="stat-number-large">1</span>
              <span className="stat-label-large">Active Team</span>
              <span className="stat-description">Trusted worldwide</span>
            </div>
            <div className="stat-item-large">
              <span className="stat-number-large">{tasks.filter(t => t.completed).length * 10}+</span>
              <span className="stat-label-large">Tasks Completed</span>
              <span className="stat-description">And counting</span>
            </div>
            <div className="stat-item-large">
              <span className="stat-number-large">99.9%</span>
              <span className="stat-label-large">Uptime</span>
              <span className="stat-description">Reliable service</span>
            </div>
            <div className="stat-item-large">
              <span className="stat-number-large">24/7</span>
              <span className="stat-label-large">Support</span>
              <span className="stat-description">Always here for you</span>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <section className="reviews">
          <div className="container">
            <div className="section-header">
              <h2>What our users say</h2>
              <p>Join thousands of satisfied teams using Dot daily</p>
            </div>
            <div className="reviews-grid">
              {reviews.map(review => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-avatar">{review.avatar}</div>
                    <div className="reviewer-info">
                      <h4>{review.name}</h4>
                      <p>{review.role}</p>
                    </div>
                    <div className="review-rating">
                      {"⭐".repeat(review.rating)}
                    </div>
                  </div>
                  <p className="review-comment">"{review.comment}"</p>
                  <div className="review-date">{review.date}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta">
          <div className="cta-content">
            <h2>Ready to transform your workflow?</h2>
            <p>Join thousands of teams already using Dot to work smarter</p>
            <div className="cta-buttons">
              <button className="btn primary large" onClick={onStart}>Start Free Trial</button>
              <button className="btn secondary large">Schedule Demo</button>
            </div>
            <div className="cta-note">No credit card required • Free forever plan available</div>
          </div>
        </section>
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="modal-overlay" onClick={() => setShowAddTask(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Task</h3>
            <input 
              type="text" 
              placeholder="Task title" 
              value={newTaskTitle} 
              onChange={(e) => setNewTaskTitle(e.target.value)} 
            />
            <input 
              type="date" 
              value={newTaskDate} 
              onChange={(e) => setNewTaskDate(e.target.value)} 
            />
            <input 
              type="time" 
              value={newTaskTime} 
              onChange={(e) => setNewTaskTime(e.target.value)} 
            />
            <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setShowAddTask(false)}>Cancel</button>
              <button className="btn primary" onClick={addTask}>Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.home {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #faf9ff 0%, #ffffff 100%);
  color: #1a1a2e;
  line-height: 1.5;
  position: relative;
  overflow-x: hidden;
  min-height: 100vh;
}

/* Background Pattern */
.schedule-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(139, 92, 246, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(139, 92, 246, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}

.floating-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.3;
}

.shape-1 {
  width: 300px;
  height: 300px;
  background: #ec4899;
  top: 10%;
  left: -100px;
  animation: float 20s infinite;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: #8b5cf6;
  bottom: 10%;
  right: -100px;
  animation: float 25s infinite reverse;
}

.shape-3 {
  width: 200px;
  height: 200px;
  background: #06b6d4;
  top: 50%;
  left: 50%;
  animation: float 15s infinite;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  33% { transform: translate(30px, -50px) rotate(120deg); }
  66% { transform: translate(-20px, 20px) rotate(240deg); }
}

/* Main Content */
.main-content {
  position: relative;
  z-index: 1;
}

/* Live Status Bar */
.live-status {
  position: sticky;
  top: 0;
  display: flex;
  justify-content: flex-end;
  gap: 24px;
  padding: 12px 40px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(139, 92, 246, 0.1);
  z-index: 10;
  font-size: 13px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #5a5a72;
}

.live-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

/* Logo Header */
.logo-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 30px;
}

.logo-icon {
  font-size: 42px;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.logo-text {
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* Hero Section */
.hero {
  padding: 60px 40px;
  max-width: 1400px;
  margin: 0 auto;
}

.hero-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 24px;
}

.star-badge {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
}

.hero-left h1 {
  font-size: 56px;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 20px;
}

.gradient-text {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-description {
  font-size: 18px;
  color: #5a5a72;
  margin-bottom: 32px;
  line-height: 1.6;
}

.actions {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
}

.trust-badge {
  display: flex;
  gap: 24px;
  padding-top: 20px;
  border-top: 1px solid #eef2f6;
}

.trust-badge span {
  font-size: 14px;
  color: #5a5a72;
}

/* Dashboard Mock */
.dashboard-mock {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.15);
  padding: 24px;
  border: 1px solid rgba(139, 92, 246, 0.2);
}

.mock-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-weight: 500;
}

.mock-dots {
  display: flex;
  gap: 6px;
}

.mock-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #e2e8f0;
}

.mock-dots span:first-child { background: #ef4444; }
.mock-dots span:nth-child(2) { background: #f59e0b; }
.mock-dots span:last-child { background: #10b981; }

.live-badge {
  margin-left: auto;
  font-size: 10px;
  background: #ef4444;
  color: white;
  padding: 2px 8px;
  border-radius: 20px;
  animation: pulse 2s infinite;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  text-align: center;
  padding: 12px;
  background: #f8fafc;
  border-radius: 12px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #8b5cf6;
}

.stat-label {
  font-size: 12px;
  color: #5a5a72;
  margin-top: 4px;
}

.stat-trend {
  font-size: 10px;
  color: #10b981;
  margin-top: 6px;
}

.stat-trend.urgent {
  color: #ef4444;
}

.mock-calendar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  justify-content: space-between;
}

.calendar-day {
  flex: 1;
  text-align: center;
  padding: 12px 8px;
  background: #f8fafc;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  position: relative;
  transition: all 0.2s;
}

.calendar-day span {
  display: block;
  font-size: 11px;
  font-weight: normal;
  color: #8b5cf6;
  margin-top: 4px;
}

.calendar-day.active {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  color: white;
}

.calendar-day.active span {
  color: rgba(255,255,255,0.8);
}

.task-dot {
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  background: #8b5cf6;
  border-radius: 50%;
}

.today-tasks h4 {
  margin-bottom: 12px;
  font-size: 16px;
}

.mock-card {
  padding: 12px 16px;
  margin-top: 8px;
  border-radius: 10px;
  background: #f8fafc;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
}

.mock-card:hover {
  transform: translateX(4px);
  background: #f1f5f9;
}

.mock-card.task-item.completed {
  opacity: 0.6;
  text-decoration: line-through;
}

.task-time {
  font-weight: 600;
  color: #8b5cf6;
  min-width: 45px;
}

.task-title {
  flex: 1;
}

.priority {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 20px;
  margin-left: auto;
}

.priority.high {
  background: #fee2e2;
  color: #ef4444;
}

.priority.medium {
  background: #fef3c7;
  color: #f59e0b;
}

.priority.low {
  background: #dcfce7;
  color: #10b981;
}

/* Features Section */
.features {
  padding: 80px 40px;
  background: white;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 48px;
}

.section-header h2 {
  font-size: 36px;
  margin-bottom: 12px;
}

.section-header p {
  font-size: 18px;
  color: #5a5a72;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 32px;
}

.feature-card {
  text-align: center;
  padding: 32px;
  background: #faf9ff;
  border-radius: 20px;
  transition: all 0.3s;
  border: 1px solid rgba(139, 92, 246, 0.1);
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 30px -12px rgba(139, 92, 246, 0.15);
  border-color: rgba(139, 92, 246, 0.3);
}

.feature-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 20px;
  margin-bottom: 12px;
}

.feature-card p {
  color: #5a5a72;
  line-height: 1.6;
}

/* Stats Section */
.stats-section {
  padding: 80px 40px;
  background: linear-gradient(135deg, #faf9ff 0%, #ffffff 100%);
}

.stats-grid-large {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  max-width: 1000px;
  margin: 0 auto;
  text-align: center;
  gap: 40px;
}

.stat-item-large {
  text-align: center;
}

.stat-number-large {
  display: block;
  font-size: 48px;
  font-weight: 800;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  margin-bottom: 8px;
}

.stat-label-large {
  font-size: 18px;
  color: #1a1a2e;
  font-weight: 600;
  display: block;
  margin-bottom: 4px;
}

.stat-description {
  font-size: 14px;
  color: #5a5a72;
}

/* Reviews Section */
.reviews {
  padding: 80px 40px;
  background: white;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 32px;
  margin-top: 48px;
}

.review-card {
  padding: 24px;
  background: #faf9ff;
  border-radius: 20px;
  border: 1px solid rgba(139, 92, 246, 0.1);
  transition: all 0.3s;
}

.review-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 92, 246, 0.1);
}

.review-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.reviewer-avatar {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
}

.reviewer-info h4 {
  font-size: 16px;
  margin-bottom: 2px;
}

.reviewer-info p {
  font-size: 12px;
  color: #5a5a72;
}

.review-rating {
  margin-left: auto;
  font-size: 12px;
}

.review-comment {
  font-size: 14px;
  line-height: 1.6;
  color: #1a1a2e;
  margin-bottom: 12px;
}

.review-date {
  font-size: 11px;
  color: #94a3b8;
}

/* CTA Section */
.cta {
  padding: 80px 40px;
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  color: white;
}

.cta-content {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.cta-content h2 {
  font-size: 36px;
  margin-bottom: 16px;
}

.cta-content p {
  font-size: 18px;
  margin-bottom: 32px;
  opacity: 0.9;
}

.cta-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 24px;
}

.btn.large {
  padding: 14px 32px;
  font-size: 16px;
}

.cta-note {
  font-size: 13px;
  opacity: 0.8;
}

/* Modal */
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
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 24px;
  padding: 32px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
}

.modal h3 {
  margin-bottom: 20px;
}

.modal input, .modal select {
  width: 100%;
  padding: 12px;
  margin-bottom: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

/* Buttons */
.btn {
  padding: 12px 24px;
  border-radius: 40px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  border: none;
}

.btn.primary {
  background: linear-gradient(135deg, #ec4899, #8b5cf6);
  color: white;
}

.btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
}

.btn.secondary {
  background: white;
  border: 1px solid #e2e8f0;
  color: #1a1a2e;
}

.btn.secondary:hover {
  background: #f8fafc;
  border-color: #8b5cf6;
}

/* Responsive */
@media (max-width: 900px) {
  .hero-content {
    grid-template-columns: 1fr;
  }
  
  .stats-grid-large {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .hero {
    padding: 40px 20px;
  }
  
  .hero-left h1 {
    font-size: 36px;
  }
  
  .live-status {
    padding: 8px 20px;
    font-size: 11px;
    gap: 12px;
  }
  
  .features, .stats-section, .reviews, .cta {
    padding: 60px 20px;
  }
  
  .section-header h2 {
    font-size: 28px;
  }
}

@media (max-width: 600px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-grid-large {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  
  .mock-calendar {
    flex-wrap: wrap;
  }
  
  .calendar-day {
    min-width: 60px;
  }
  
  .cta-buttons {
    flex-direction: column;
  }
}
`;

export default Home;