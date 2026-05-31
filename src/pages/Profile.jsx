import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabaseClient';
import useAuth from '../components/shared/hooks/useAuth';
import { fetchUserProfile, updateUserProfile } from '../services/userService';
import { getTasks, deleteAllTasksForUser } from '../services/taskService';

const Profile = () => {
  const { user, role, setRole, signOut, profile, refreshProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [roleMessage, setRoleMessage] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const [modal, setModal] = useState(null);

  const [fullName, setFullName] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [isDeletingData, setIsDeletingData] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const displayName = useMemo(() => {
    return (
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      user?.email ||
      'User'
    );
  }, [profile?.full_name, user?.user_metadata?.full_name, user?.email]);

  useEffect(() => {
    if (modal === 'edit') {
      setFullName(
        profile?.full_name ||
          user?.user_metadata?.full_name ||
          ''
      );
    }
    if (modal === 'password') {
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [modal, profile?.full_name, user?.user_metadata?.full_name]);

  const clearFeedback = () => {
    setActionMessage('');
    setActionError('');
  };

  const handleRoleChange = async (event) => {
    const nextRole = event.target.value;
    setIsSavingRole(true);
    setRoleMessage('');
    const { error } = await setRole(nextRole);
    if (error) {
      setRoleMessage('Unable to update role right now.');
    } else {
      setRoleMessage(`Role updated to ${nextRole}.`);
    }
    setIsSavingRole(false);
  };

  const handleSaveProfile = async () => {
    if (!user?.id) return;
    setIsSavingProfile(true);
    clearFeedback();
    const name = fullName.trim() || user.email;

    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: name },
    });
    if (authError) {
      setActionError(authError.message);
      setIsSavingProfile(false);
      return;
    }

    const { error: profileError } = await updateUserProfile(user.id, {
      full_name: name,
    });
    if (profileError) {
      setActionError(profileError.message);
      setIsSavingProfile(false);
      return;
    }

    await refreshProfile();
    setActionMessage('Profile updated.');
    setModal(null);
    setIsSavingProfile(false);
  };

  const handleChangePassword = async () => {
    clearFeedback();
    if (newPassword.length < 6) {
      setActionError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setActionError('Passwords do not match.');
      return;
    }
    setIsSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setActionError(error.message);
    } else {
      setActionMessage('Password updated. You stay signed in.');
      setModal(null);
    }
    setIsSavingPassword(false);
  };

  const handleDownloadData = async () => {
    if (!user?.id) return;
    clearFeedback();
    try {
      const [{ data: tasks, error: tasksErr }, { data: prof, error: profErr }] =
        await Promise.all([getTasks(user.id), fetchUserProfile(user.id)]);

      if (tasksErr) throw tasksErr;
      if (profErr) throw profErr;

      const payload = {
        exportedAt: new Date().toISOString(),
        user: {
          id: user.id,
          email: user.email,
          metadata: user.user_metadata,
        },
        profile: prof ?? null,
        tasks: tasks ?? [],
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dot-export-${user.id.slice(0, 8)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setActionMessage('Download started.');
    } catch (e) {
      setActionError(e?.message || 'Could not export data.');
    }
  };

  const handleDeleteMyData = async () => {
    if (!user?.id) return;
    setIsDeletingData(true);
    clearFeedback();
    const { error } = await deleteAllTasksForUser(user.id);
    if (error) {
      setActionError(error.message || 'Could not delete tasks.');
      setIsDeletingData(false);
      setModal(null);
      return;
    }
    await signOut();
  };

  if (isLoading) {
    return <div style={styles.loading}>Loading profile...</div>;
  }

  const accountRows = [
    { label: 'Display name', value: displayName },
    { label: 'Email', value: user?.email || 'Not available' },
    { label: 'User ID', value: user?.id || 'Not available' },
    { label: 'Role', value: role || 'member' },
    { label: 'Plan', value: 'Free' },
    { label: 'Status', value: 'Active' },
  ];

  const closeModal = () => setModal(null);

  const overlay = (children) => (
    <div
      role="presentation"
      style={styles.overlay}
      onClick={closeModal}
      onKeyDown={(e) => e.key === 'Escape' && closeModal()}
    >
      <div
        role="dialog"
        aria-modal="true"
        style={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.hero}>
          <div style={styles.avatar}>
            {(displayName[0] || 'U').toUpperCase()}
          </div>
          <div>
            <p style={styles.eyebrow}>Account Center</p>
            <h1 style={styles.title}>Profile Settings</h1>
            <p style={styles.subtitle}>
              Manage your account details and security preferences.
            </p>
          </div>
        </div>

        {(actionMessage || actionError) && (
          <div
            style={{
              ...styles.banner,
              ...(actionError ? styles.bannerError : styles.bannerOk),
            }}
          >
            {actionError || actionMessage}
          </div>
        )}

        <div style={styles.grid}>
          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Account Information</h2>
            <div style={styles.list}>
              {accountRows.map((item) => (
                <div key={item.label} style={styles.row}>
                  <span style={styles.label}>{item.label}</span>
                  <span style={styles.value}>{item.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section style={styles.card}>
            <h2 style={styles.sectionTitle}>Quick Actions</h2>
            <p style={styles.helper}>
              Use these actions to keep your account updated and secure.
            </p>
            <div style={styles.actionList}>
              <label style={styles.roleLabel}>Workspace role</label>
              <select
                value={role}
                onChange={handleRoleChange}
                disabled={isSavingRole}
                style={styles.roleSelect}
              >
                <option value="member">Member</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
              {roleMessage ? <p style={styles.roleMessage}>{roleMessage}</p> : null}

              <button
                type="button"
                style={styles.primaryBtn}
                onClick={() => {
                  clearFeedback();
                  setModal('edit');
                }}
              >
                Edit Profile
              </button>
              <button
                type="button"
                style={styles.secondaryBtn}
                onClick={() => {
                  clearFeedback();
                  setModal('password');
                }}
              >
                Change Password
              </button>
              <button
                type="button"
                style={styles.secondaryBtn}
                onClick={handleDownloadData}
              >
                Download Data
              </button>
              <button
                type="button"
                style={styles.dangerBtn}
                onClick={() => {
                  clearFeedback();
                  setModal('delete');
                }}
              >
                Delete Account
              </button>
            </div>
          </section>
        </div>
      </div>

      {modal === 'edit' &&
        overlay(
          <>
            <h3 style={styles.modalTitle}>Edit profile</h3>
            <p style={styles.modalHint}>
              Updates your display name in auth and in the profiles table.
            </p>
            <label style={styles.inputLabel}>Display name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={styles.input}
              placeholder="Your name"
            />
            <div style={styles.modalActions}>
              <button type="button" style={styles.secondaryBtn} onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                style={styles.primaryBtn}
                disabled={isSavingProfile}
                onClick={handleSaveProfile}
              >
                {isSavingProfile ? 'Saving…' : 'Save'}
              </button>
            </div>
          </>
        )}

      {modal === 'password' &&
        overlay(
          <>
            <h3 style={styles.modalTitle}>Change password</h3>
            <p style={styles.modalHint}>Choose a new password (min. 6 characters).</p>
            <label style={styles.inputLabel}>New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
            <label style={{ ...styles.inputLabel, marginTop: 10 }}>Confirm password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={styles.input}
              autoComplete="new-password"
            />
            <div style={styles.modalActions}>
              <button type="button" style={styles.secondaryBtn} onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                style={styles.primaryBtn}
                disabled={isSavingPassword}
                onClick={handleChangePassword}
              >
                {isSavingPassword ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </>
        )}

      {modal === 'delete' &&
        overlay(
          <>
            <h3 style={styles.modalTitle}>Delete account data</h3>
            <p style={styles.modalHint}>
              Removing your <strong>tasks</strong> cannot be undone. Your Supabase login
              account itself is only removed from the Auth dashboard or by an admin
              (client apps cannot delete the auth user without a server function).
            </p>
            <div style={styles.modalActions}>
              <button type="button" style={styles.secondaryBtn} onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                style={styles.secondaryBtn}
                onClick={async () => {
                  await signOut();
                  closeModal();
                }}
              >
                Sign out only
              </button>
              <button
                type="button"
                style={styles.dangerBtn}
                disabled={isDeletingData}
                onClick={handleDeleteMyData}
              >
                {isDeletingData ? 'Working…' : 'Delete my tasks & sign out'}
              </button>
            </div>
          </>
        )}
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    overflowX: 'hidden',
    padding: '28px 20px 36px',
    fontFamily: 'Inter, sans-serif',
    background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 50%, #eef2f7 100%)',
  },
  container: {
    maxWidth: 980,
    margin: '0 auto',
  },
  banner: {
    marginBottom: 14,
    padding: '12px 14px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 600,
  },
  bannerOk: {
    background: 'rgba(34,197,94,0.12)',
    border: '1px solid rgba(34,197,94,0.35)',
    color: '#166534',
  },
  bannerError: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.35)',
    color: '#991b1b',
  },
  hero: {
    borderRadius: 16,
    padding: 20,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.86), rgba(255,255,255,0.72))',
    border: '1px solid rgba(255,255,255,0.95)',
    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.08)',
    display: 'flex',
    gap: 14,
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: '999px',
    background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
    color: '#fff',
    fontWeight: 800,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    boxShadow: '0 10px 24px rgba(99, 102, 241, 0.28)',
  },
  eyebrow: {
    margin: 0,
    fontSize: 11,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.7px',
    fontWeight: 700,
  },
  title: {
    margin: '2px 0 0 0',
    color: '#0f172a',
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: '-0.4px',
  },
  subtitle: {
    margin: '6px 0 0 0',
    color: '#5f667a',
    fontSize: 14,
  },
  grid: {
    display: 'grid',
    gap: 14,
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  },
  card: {
    borderRadius: 16,
    padding: 20,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.86), rgba(255,255,255,0.72))',
    border: '1px solid rgba(255,255,255,0.95)',
    boxShadow: '0 12px 24px rgba(15, 23, 42, 0.08)',
  },
  sectionTitle: {
    margin: 0,
    fontSize: 21,
    color: '#0f172a',
    fontWeight: 700,
  },
  helper: {
    margin: '8px 0 16px',
    color: '#6b7280',
    fontSize: 13,
    lineHeight: 1.6,
  },
  list: {
    marginTop: 12,
    display: 'grid',
    gap: 8,
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    borderRadius: 10,
    padding: '12px 14px',
    background: 'rgba(255,255,255,0.92)',
    border: '1px solid rgba(148, 163, 184, 0.2)',
  },
  label: {
    color: '#5b6372',
    fontWeight: 600,
    fontSize: 13,
  },
  value: {
    color: '#0f172a',
    fontWeight: 600,
    fontSize: 13,
    maxWidth: 300,
    textAlign: 'right',
    overflowWrap: 'anywhere',
  },
  actionList: {
    display: 'grid',
    gap: 8,
  },
  roleLabel: {
    color: '#5b6372',
    fontSize: 12,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: 4,
  },
  roleSelect: {
    border: '1px solid rgba(139,92,246,0.3)',
    borderRadius: 12,
    padding: '11px 12px',
    background: 'rgba(255,255,255,0.9)',
    color: '#1f2937',
    fontWeight: 600,
    cursor: 'pointer',
  },
  roleMessage: {
    margin: '2px 0 8px',
    fontSize: 12,
    color: '#b45309',
    fontWeight: 600,
    lineHeight: 1.45,
  },
  primaryBtn: {
    border: 'none',
    borderRadius: 12,
    padding: '11px 12px',
    background: 'linear-gradient(90deg, #8b5cf6 0%, #ec4899 50%, #3b82f6 100%)',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 10px 18px rgba(139, 92, 246, 0.28)',
  },
  secondaryBtn: {
    border: '1px solid rgba(139,92,246,0.3)',
    borderRadius: 12,
    padding: '11px 12px',
    background: 'rgba(139,92,246,0.08)',
    color: '#5b21b6',
    fontWeight: 600,
    cursor: 'pointer',
  },
  dangerBtn: {
    border: 'none',
    borderRadius: 12,
    padding: '11px 12px',
    background: 'linear-gradient(90deg,#ef4444,#f97316)',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
  },
  loading: {
    minHeight: '140px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 17,
    fontWeight: 700,
    color: '#6366f1',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15,23,42,0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: 16,
  },
  modal: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 22,
    background: 'rgba(255,255,255,0.98)',
    border: '1px solid rgba(148,163,184,0.25)',
    boxShadow: '0 24px 48px rgba(15,23,42,0.18)',
  },
  modalTitle: {
    margin: '0 0 8px',
    fontSize: 20,
    fontWeight: 800,
    color: '#0f172a',
  },
  modalHint: {
    margin: '0 0 16px',
    fontSize: 13,
    color: '#64748b',
    lineHeight: 1.55,
  },
  inputLabel: {
    display: 'block',
    fontSize: 12,
    fontWeight: 700,
    color: '#475569',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid rgba(148,163,184,0.45)',
    fontSize: 14,
    fontFamily: 'inherit',
  },
  modalActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'flex-end',
    marginTop: 18,
  },
};

export default Profile;
