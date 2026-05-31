import React, { useState, useEffect, useCallback } from 'react';
import { getTasks } from '../services/taskService';
import useAuth from '../components/shared/hooks/useAuth';
import { useWorkspaceStore } from '../store/workspaceStore';

const Analytics = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const activities = useWorkspaceStore((s) => s.activities);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await getTasks(user.id);
    setTasks(Array.isArray(data) ? data : []);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const total = tasks.length;
  const done = tasks.filter((t) => (t.status || '') === 'done').length;
  const inProgress = tasks.filter((t) => (t.status || '') === 'in_progress').length;
  const todo = tasks.filter((t) => !t.status || t.status === 'todo').length;
  const high = tasks.filter((t) => t.priority === 'high').length;

  const pct = total ? Math.round((done / total) * 100) : 0;

  const box = {
    padding: 16,
    borderRadius: 12,
    background: 'rgba(255,255,255,0.85)',
    border: '1px solid rgba(255,255,255,0.95)',
    boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
  };

  return (
    <div style={{ padding: 'clamp(12px, 3vw, 24px)', textAlign: 'left', fontFamily: 'Inter, sans-serif' }}>
        <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(22px, 4vw, 28px)', color: '#0f172a' }}>
          Analytics dashboard
        </h1>
        <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14 }}>
          Overview of workload and completion. Restrict advanced exports via roles in production.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={box}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Total tasks</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#6366f1' }}>{total}</div>
          </div>
          <div style={box}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Done</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#22c55e' }}>{done}</div>
          </div>
          <div style={box}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>In progress</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#f59e0b' }}>{inProgress}</div>
          </div>
          <div style={box}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Todo</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#8b5cf6' }}>{todo}</div>
          </div>
          <div style={box}>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>High priority</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#ef4444' }}>{high}</div>
          </div>
        </div>

        <div style={{ ...box, maxWidth: 560 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Completion rate</div>
          <div
            style={{
              height: 12,
              borderRadius: 999,
              background: '#e2e8f0',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #8b5cf6, #3b82f6)',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <div style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>{pct}% complete</div>
        </div>

        <div style={{ ...box, marginTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Recent activity (sample)</div>
          <ul style={{ margin: 0, paddingLeft: 18, color: '#475569', fontSize: 13 }}>
            {activities.slice(0, 5).map((a) => (
              <li key={a.id} style={{ marginBottom: 6 }}>
                {a.message}
                <span style={{ color: '#94a3b8', fontSize: 11 }}> — {new Date(a.at).toLocaleString()}</span>
              </li>
            ))}
            {!activities.length && <li style={{ listStyle: 'none', marginLeft: -18 }}>No activity yet. Use tasks or Kanban.</li>}
          </ul>
        </div>
      </div>
  );
};

export default Analytics;
