import React from 'react';
import useAuth from '../shared/hooks/useAuth';

const allowed = (role, minRole) => {
  const order = { member: 0, manager: 1, admin: 2 };
  return (order[role] ?? 0) >= (order[minRole] ?? 0);
};

const RoleGuard = ({ minRole = 'member', children, fallback }) => {
  const { role } = useAuth();

  if (!allowed(role, minRole)) {
    return (
      fallback || (
        <div
          style={{
            padding: 24,
            borderRadius: 14,
            background: 'rgba(255,255,255,0.75)',
            border: '1px solid rgba(148,163,184,0.35)',
            color: '#475569',
            maxWidth: 520,
            margin: '24px auto',
            textAlign: 'left',
          }}
        >
          <h2 style={{ margin: '0 0 8px', color: '#0f172a' }}>Restricted</h2>
          <p style={{ margin: 0 }}>
            You need <strong>{minRole}</strong> access or higher to view this section. Ask an admin to update your role in Supabase user metadata
            (<code style={{ fontSize: 12 }}>app_role</code>).
          </p>
        </div>
      )
    );
  }

  return children;
};

export default RoleGuard;
