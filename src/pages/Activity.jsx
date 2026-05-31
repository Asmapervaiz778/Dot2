import React from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';

const Activity = () => {
  const activities = useWorkspaceStore((s) => s.activities);
  const clearActivities = useWorkspaceStore((s) => s.clearActivities);

  return (
    <div style={{ padding: 'clamp(12px, 3vw, 24px)', textAlign: 'left', fontFamily: 'Inter, sans-serif', maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 'clamp(22px, 4vw, 28px)', color: '#0f172a' }}>Activity log</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 14 }}>Audit-style timeline of changes in your workspace.</p>
        </div>
        <button
          type="button"
          onClick={() => clearActivities()}
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            border: '1px solid rgba(148,163,184,0.4)',
            background: '#fff',
            cursor: 'pointer',
            fontWeight: 600,
            color: '#475569',
          }}
        >
          Clear log
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {activities.map((a) => (
          <div
            key={a.id}
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.85)',
              border: '1px solid rgba(255,255,255,0.95)',
              boxShadow: '0 6px 16px rgba(15,23,42,0.06)',
            }}
          >
            <div style={{ fontSize: 13, color: '#0f172a', fontWeight: 600 }}>{a.message}</div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
              {new Date(a.at).toLocaleString()}
            </div>
          </div>
        ))}
        {!activities.length && (
          <div style={{ padding: 24, textAlign: 'center', color: '#64748b' }}>No activity recorded yet.</div>
        )}
      </div>
    </div>
  );
};

export default Activity;
