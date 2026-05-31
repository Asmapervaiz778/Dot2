import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Enter your email address above first.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    setLoading(false);
    if (resetError) setError(resetError.message);
    else { setForgotSent(true); setSuccess('Password reset link sent! Check your email.'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error: authError } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (authError) setError(authError.message);
    else setSuccess(isSignUp ? 'Account created! Check your email if confirmation is required.' : 'Login successful!');

    setLoading(false);
  };

  const oauthLogin = async (provider) => {
    setError(null);
    setOauthLoading(provider);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (oauthError) {
      setError(oauthError.message);
      setOauthLoading(null);
    }
  };

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      fontFamily: 'Inter, system-ui, sans-serif',
      background: `
        radial-gradient(circle at top left, rgba(245,158,11,0.08), transparent 32%),
        radial-gradient(circle at top right, rgba(139,92,246,0.12), transparent 38%),
        linear-gradient(135deg, #f8fafc, #f1f5f9, #eef2f7)
      `,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      padding: '32px 28px',
      borderRadius: 16,
      background: 'linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.82))',
      border: '1px solid rgba(255,255,255,0.95)',
      boxShadow: '0 20px 50px rgba(15, 23, 42, 0.12)',
    },
    title: {
      fontSize: 26,
      textAlign: 'center',
      fontWeight: 800,
      margin: '0 0 6px 0',
      color: '#0f172a',
      letterSpacing: '-0.3px',
    },
    gradientText: {
      background: 'linear-gradient(90deg, #8b5cf6, #ec4899, #3b82f6)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    },
    subtitle: {
      textAlign: 'center',
      color: '#64748b',
      margin: '0 0 22px 0',
      fontSize: 14,
    },
    oauthBtn: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      padding: '12px 14px',
      borderRadius: 12,
      border: '1px solid rgba(148, 163, 184, 0.35)',
      background: '#ffffff',
      color: '#1e293b',
      fontSize: 14,
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'box-shadow 0.2s, border-color 0.2s',
    },
    googleBtn: {
      border: '1px solid #dadce0',
      background: '#ffffff',
    },
    githubBtn: {
      marginTop: 10,
    },
    iconWrap: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    divider: {
      textAlign: 'center',
      margin: '18px 0',
      color: '#94a3b8',
      fontSize: 12,
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.06em',
    },
    input: {
      width: '100%',
      padding: '12px 14px',
      marginBottom: 12,
      borderRadius: 12,
      border: '1px solid rgba(99, 102, 241, 0.2)',
      background: '#ffffff',
      color: '#0f172a',
      outline: 'none',
      fontSize: 14,
      boxSizing: 'border-box',
    },
    submitBtn: {
      width: '100%',
      padding: '12px',
      borderRadius: 12,
      border: 'none',
      background: 'linear-gradient(90deg, #8b5cf6, #6366f1)',
      color: 'white',
      fontWeight: 700,
      fontSize: 15,
      cursor: 'pointer',
      marginTop: 4,
      boxShadow: '0 10px 24px rgba(99, 102, 241, 0.35)',
    },
    submitBtnDisabled: {
      opacity: 0.65,
      cursor: 'not-allowed',
    },
    toggle: {
      textAlign: 'center',
      marginTop: 16,
      fontSize: 13,
      color: '#6366f1',
      cursor: 'pointer',
      fontWeight: 600,
    },
    errorText: { color: '#dc2626', fontSize: 13, margin: '0 0 8px 0' },
    successText: { color: '#059669', fontSize: 13, margin: '0 0 8px 0' },
    passwordWrap: {
      position: 'relative',
      marginBottom: 12,
    },
    eyeBtn: {
      position: 'absolute',
      right: 12,
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#94a3b8',
      display: 'flex',
      alignItems: 'center',
      padding: 0,
    },
    forgotRow: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginBottom: 10,
      marginTop: -4,
    },
    forgotBtn: {
      background: 'none',
      border: 'none',
      color: '#6366f1',
      fontSize: 13,
      fontWeight: 600,
      cursor: 'pointer',
      padding: 0,
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          Welcome to <span style={styles.gradientText}>Dot</span>
        </h1>

        <p style={styles.subtitle}>
          {isSignUp ? 'Create your account' : 'Sign in to continue'}
        </p>

        <button
          type="button"
          style={{ ...styles.oauthBtn, ...styles.googleBtn }}
          onClick={() => oauthLogin('google')}
          disabled={!!oauthLoading}
        >
          <span style={styles.iconWrap}>
            <GoogleIcon />
          </span>
          {oauthLoading === 'google' ? 'Redirecting…' : 'Continue with Google'}
        </button>

        <button
          type="button"
          style={{ ...styles.oauthBtn, ...styles.githubBtn }}
          onClick={() => oauthLogin('github')}
          disabled={!!oauthLoading}
        >
          <span style={styles.iconWrap}>
            <img
              width={20}
              height={20}
              alt=""
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg"
            />
          </span>
          {oauthLoading === 'github' ? 'Redirecting…' : 'Continue with GitHub'}
        </button>

        <div style={styles.divider}>or use email</div>

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div style={styles.passwordWrap}>
            <input
              style={{ ...styles.input, marginBottom: 0, paddingRight: 44 }}
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              style={styles.eyeBtn}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>

          {!isSignUp && !forgotSent && (
            <div style={styles.forgotRow}>
              <button
                type="button"
                onClick={handleForgotPassword}
                style={styles.forgotBtn}
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && <p style={styles.errorText}>{error}</p>}
          {success && <p style={styles.successText}>{success}</p>}

          <button
            type="submit"
            style={{
              ...styles.submitBtn,
              ...(loading ? styles.submitBtnDisabled : {}),
            }}
            disabled={loading}
          >
            {loading ? 'Please wait…' : isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p
          role="button"
          tabIndex={0}
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError(null);
            setSuccess(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsSignUp(!isSignUp);
              setError(null);
              setSuccess(null);
            }
          }}
          style={styles.toggle}
        >
          {isSignUp ? 'Already have an account? Login' : 'Create new account'}
        </p>
      </div>
    </div>
  );
};

export default Login;
