import React, { useState, useEffect, useCallback } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskService";
import useAuth from "../components/shared/hooks/useAuth";

const Calendar = () => {
  const { user, role } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("12:00");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");
  const [showAddModal, setShowAddModal] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);

  // Load tasks from API
  const loadTasks = useCallback(async () => {
    if (!user?.id) {
      setTasks([]);
      setInitialLoading(false);
      return;
    }
    
    try {
      const { data, error: fetchError } = await getTasks(user.id, role);
      if (fetchError) {
        console.error('Error loading tasks:', fetchError);
        setError('Failed to load tasks');
      } else {
        setTasks(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to load tasks');
    } finally {
      setInitialLoading(false);
    }
  }, [user?.id, role]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Get days in month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const formatDate = (date) => {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDateForDisplay = (date) => {
    if (!date) return "";
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getTasksForDate = (date) => {
    if (!date) return [];
    const dateStr = formatDate(date);
    return tasks.filter((task) => {
      const taskDate = task.due_date || task.dueDate || task.date;
      return taskDate === dateStr;
    });
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) {
      setError("Please enter a task title");
      return;
    }
    
    if (!selectedDate) {
      setError("Please select a date");
      return;
    }
    
    if (!user?.id) {
      setError("Please log in to add tasks");
      return;
    }
    
    setLoading(true);
    setError("");
    
    try {
      const taskData = {
        title: newTaskTitle.trim(),
        description: "",
        priority: newTaskPriority,
        status: "todo",
        due_date: formatDate(selectedDate),
        due_time: newTaskTime,
        user_id: user.id,
        created_by: user.id,
      };
      
      const { data, error: createError } = await createTask(taskData);
      
      if (createError) {
        setError(createError.message || "Failed to create task");
        return;
      }
      
      if (data && data[0]) {
        await loadTasks();
        setNewTaskTitle("");
        setNewTaskTime("12:00");
        setNewTaskPriority("medium");
        setShowAddModal(false);
        setError("");
      }
    } catch (err) {
      console.error("Error adding task:", err);
      setError("Failed to add task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskComplete = async (task) => {
    try {
      const newStatus = task.status === 'done' ? 'todo' : 'done';
      const { error: updateError } = await updateTask(task.id, {
        ...task,
        status: newStatus
      });
      
      if (updateError) {
        setError("Failed to update task");
        return;
      }
      
      await loadTasks();
    } catch (err) {
      console.error("Error updating task:", err);
      setError("Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    
    try {
      const { error: deleteError } = await deleteTask(taskId);
      
      if (deleteError) {
        setError("Failed to delete task");
        return;
      }
      
      await loadTasks();
    } catch (err) {
      console.error("Error deleting task:", err);
      setError("Failed to delete task");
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

  if (initialLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading calendar...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.calendarWrapper}>
        {/* Error Message */}
        {error && (
          <div style={styles.errorMessage}>
            <span>⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError("")} style={styles.errorClose}>✕</button>
          </div>
        )}

        {/* Calendar Header */}
        <div style={styles.header}>
          <div style={styles.nav}>
            <button onClick={prevMonth} style={styles.navBtn}>←</button>
            <h2 style={styles.monthTitle}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
            <button onClick={nextMonth} style={styles.navBtn}>→</button>
            <button onClick={goToToday} style={styles.todayBtn}>Today</button>
          </div>
        </div>

        {/* Weekdays */}
        <div style={styles.weekdays}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} style={styles.weekday}>{day}</div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div style={styles.grid}>
          {days.map((day, index) => {
            const isToday = day && formatDate(day) === formatDate(new Date());
            const tasksForDay = getTasksForDate(day);
            const isSelected = day && selectedDate && formatDate(day) === formatDate(selectedDate);

            return (
              <div
                key={index}
                style={{
                  ...styles.day,
                  ...(!day ? styles.emptyDay : {}),
                  ...(isToday ? styles.today : {}),
                  ...(isSelected ? styles.selectedDay : {}),
                }}
                onClick={() => {
                  if (day) {
                    setSelectedDate(day);
                    setShowAddModal(true);
                  }
                }}
              >
                {day && (
                  <>
                    <span style={styles.dayNumber}>{day.getDate()}</span>
                    <div style={styles.dayTasks}>
                      {tasksForDay.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          style={{
                            ...styles.taskBadge,
                            ...(task.status === 'done' ? styles.completedTask : {}),
                            borderLeftColor: getPriorityColor(task.priority)
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={task.status === 'done'}
                            onChange={() => toggleTaskComplete(task)}
                            style={styles.checkbox}
                          />
                          <span style={styles.taskTitle}>{task.title}</span>
                          <button
                            style={styles.deleteBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTask(task.id);
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {tasksForDay.length > 3 && (
                        <div style={styles.moreTasks}>+{tasksForDay.length - 3} more</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Task Modal */}
        {showAddModal && (
          <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>Add Task</h3>
                <button onClick={() => setShowAddModal(false)} style={styles.modalClose}>✕</button>
              </div>
              
              <div style={styles.modalBody}>
                <p style={styles.selectedDateText}>{formatDateForDisplay(selectedDate)}</p>
                
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  style={styles.taskInput}
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
                />
                
                <div style={styles.taskDetails}>
                  <div style={styles.detailField}>
                    <label style={styles.detailLabel}>Time</label>
                    <input
                      type="time"
                      value={newTaskTime}
                      onChange={(e) => setNewTaskTime(e.target.value)}
                      style={styles.timeInput}
                    />
                  </div>
                  
                  <div style={styles.detailField}>
                    <label style={styles.detailLabel}>Priority</label>
                    <select 
                      value={newTaskPriority} 
                      onChange={(e) => setNewTaskPriority(e.target.value)}
                      style={styles.prioritySelect}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div style={styles.modalFooter}>
                <button onClick={() => setShowAddModal(false)} style={styles.cancelBtn}>
                  Cancel
                </button>
                <button 
                  onClick={handleAddTask}
                  disabled={loading || !newTaskTitle.trim()}
                  style={{
                    ...styles.addBtn,
                    ...((loading || !newTaskTitle.trim()) ? styles.disabledBtn : {})
                  }}
                >
                  {loading ? "Adding..." : "Add Task"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        button:hover {
          transform: translateY(-2px);
          transition: transform 0.2s;
        }
        
        button:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 100px)',
    padding: '24px',
    background: '#f8fafc',
  },
  calendarWrapper: {
    maxWidth: '1400px',
    margin: '0 auto',
    background: 'white',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  },
  loadingContainer: {
    minHeight: '400px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
    background: '#f8fafc',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #8b5cf6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorMessage: {
    marginBottom: '20px',
    padding: '12px 16px',
    background: '#fee2e2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    color: '#dc2626',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  errorClose: {
    marginLeft: 'auto',
    background: 'none',
    border: 'none',
    color: '#dc2626',
    cursor: 'pointer',
    fontSize: '18px',
  },
  header: {
    marginBottom: '24px',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  navBtn: {
    background: '#f1f5f9',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '18px',
    transition: 'all 0.2s',
    color: '#475569',
  },
  monthTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#1e293b',
    minWidth: '200px',
    textAlign: 'center',
  },
  todayBtn: {
    background: '#8b5cf6',
    color: 'white',
    border: 'none',
    padding: '8px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  weekdays: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    marginBottom: '12px',
  },
  weekday: {
    textAlign: 'center',
    padding: '12px',
    fontWeight: '600',
    color: '#64748b',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
  },
  day: {
    minHeight: '120px',
    background: '#ffffff',
    borderRadius: '12px',
    padding: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '1px solid #e2e8f0',
  },
  emptyDay: {
    background: 'transparent',
    cursor: 'default',
    border: '1px solid transparent',
  },
  today: {
    background: '#fef3c7',
    borderColor: '#f59e0b',
  },
  selectedDay: {
    background: '#ede9fe',
    borderColor: '#8b5cf6',
  },
  dayNumber: {
    fontWeight: '700',
    fontSize: '14px',
    display: 'inline-block',
    marginBottom: '8px',
    padding: '4px 8px',
    borderRadius: '8px',
    color: '#475569',
  },
  dayTasks: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  taskBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 8px',
    background: '#f8fafc',
    borderRadius: '8px',
    fontSize: '11px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    borderLeft: '3px solid #8b5cf6',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  completedTask: {
    opacity: 0.6,
    textDecoration: 'line-through',
  },
  checkbox: {
    width: '14px',
    height: '14px',
    cursor: 'pointer',
  },
  taskTitle: {
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: '500',
    color: '#1e293b',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '0 4px',
    transition: 'color 0.2s',
  },
  moreTasks: {
    fontSize: '10px',
    color: '#8b5cf6',
    padding: '4px',
    textAlign: 'center',
    fontWeight: '500',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  modal: {
    background: 'white',
    borderRadius: '24px',
    width: '450px',
    maxWidth: '90%',
    overflow: 'hidden',
    animation: 'modalSlideIn 0.3s ease-out',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #e2e8f0',
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#1e293b',
  },
  modalClose: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#94a3b8',
    transition: 'color 0.2s',
  },
  modalBody: {
    padding: '24px',
  },
  selectedDateText: {
    fontSize: '14px',
    color: '#8b5cf6',
    fontWeight: '500',
    marginBottom: '16px',
  },
  taskInput: {
    width: '100%',
    padding: '12px',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '14px',
    marginBottom: '20px',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  taskDetails: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  detailField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  detailLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  timeInput: {
    padding: '10px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
  },
  prioritySelect: {
    padding: '10px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    backgroundColor: 'white',
    transition: 'border-color 0.2s',
  },
  modalFooter: {
    display: 'flex',
    gap: '12px',
    padding: '20px 24px',
    borderTop: '1px solid #e2e8f0',
  },
  cancelBtn: {
    flex: 1,
    padding: '12px',
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '600',
    color: '#475569',
    transition: 'all 0.2s',
  },
  addBtn: {
    flex: 1,
    padding: '12px',
    background: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  disabledBtn: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};

export default Calendar;