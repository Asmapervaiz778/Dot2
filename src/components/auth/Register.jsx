import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import Button from '../ui/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setSuccess(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name
            }
          }
        });

      if (signUpError) {
        setError(signUpError.message);
      } else if (data?.session) {
        setSuccess(
          'Account created and signed in successfully!'
        );
      } else {
        setSuccess(
          'Account created! Please check your email to confirm your account.'
        );
      }
    } catch (err) {
      setError(
        'An unexpected error occurred. Please try again.'
      );
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',

        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',

        padding: '40px',

        overflow: 'hidden',
        position: 'relative',

        fontFamily: 'Inter, sans-serif',

        background: `
          radial-gradient(circle at top left, rgba(245,158,11,0.25), transparent 25%),
          radial-gradient(circle at top right, rgba(139,92,246,0.25), transparent 30%),
          radial-gradient(circle at bottom center, rgba(96,165,250,0.18), transparent 30%),
          linear-gradient(
            135deg,
            #fdf2f8 0%,
            #ede9fe 35%,
            #dbeafe 70%,
            #ffffff 100%
          )
        `
      }}
    >
      {/* Background Glow */}
      <div
        style={{
          position: 'absolute',
          width: '400px',
          height: '400px',

          background: '#8b5cf6',

          filter: 'blur(120px)',
          opacity: 0.15,

          top: '-100px',
          left: '-100px'
        }}
      />

      <div
        style={{
          position: 'relative',

          width: '100%',
          maxWidth: '460px',

          padding: '50px',

          borderRadius: '32px',

          background: 'rgba(255,255,255,0.7)',

          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',

          border: '1px solid rgba(255,255,255,0.5)',

          boxShadow:
            '0 20px 50px rgba(139,92,246,0.12)'
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '36px'
          }}
        >
          <div
            style={{
              width: '70px',
              height: '70px',

              margin: '0 auto 20px',

              borderRadius: '22px',

              background:
                'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #3b82f6 100%)',

              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',

              color: 'white',

              fontSize: '28px',
              fontWeight: '800',

              boxShadow:
                '0 15px 35px rgba(139,92,246,0.28)'
            }}
          >
            D
          </div>

          <h1
            style={{
              fontSize: '40px',
              fontWeight: '800',

              margin: '0 0 12px',

              color: '#111827',

              letterSpacing: '-1px'
            }}
          >
            Create Account
          </h1>

          <p
            style={{
              color: '#6b7280',

              margin: 0,

              fontSize: '16px',
              lineHeight: '1.7'
            }}
          >
            Join Dot Digital and experience modern fintech
            dashboard design.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px'
          }}
        >
          {/* Name */}
          <div>
            <label
              style={{
                display: 'block',

                marginBottom: '10px',

                color: '#374151',

                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              style={inputStyle}
            />
          </div>

          {/* Email */}
          <div>
            <label
              style={{
                display: 'block',

                marginBottom: '10px',

                color: '#374151',

                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div>
            <label
              style={{
                display: 'block',

                marginBottom: '10px',

                color: '#374151',

                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Create a password"
              style={inputStyle}
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label
              style={{
                display: 'block',

                marginBottom: '10px',

                color: '#374151',

                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Confirm your password"
              style={inputStyle}
            />
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                padding: '14px',

                borderRadius: '14px',

                background: 'rgba(239,68,68,0.08)',

                border:
                  '1px solid rgba(239,68,68,0.2)',

                color: '#ef4444',

                fontSize: '14px'
              }}
            >
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div
              style={{
                padding: '14px',

                borderRadius: '14px',

                background: 'rgba(16,185,129,0.08)',

                border:
                  '1px solid rgba(16,185,129,0.2)',

                color: '#10b981',

                fontSize: '14px'
              }}
            >
              {success}
            </div>
          )}

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',

              padding: '16px',

              border: 'none',
              borderRadius: '16px',

              background:
                'linear-gradient(90deg, #8b5cf6, #ec4899)',

              color: 'white',

              fontSize: '16px',
              fontWeight: '700',

              cursor: 'pointer',

              marginTop: '8px',

              boxShadow:
                '0 12px 28px rgba(139,92,246,0.25)',

              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform =
                'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform =
                'translateY(0)';
            }}
          >
            {loading
              ? 'Creating Account...'
              : 'Create Account'}
          </button>
        </form>

        {/* Footer */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '28px'
          }}
        >
          <p
            style={{
              color: '#6b7280',
              fontSize: '14px'
            }}
          >
            Already have an account?{' '}
            <a
              href="#"
              style={{
                color: '#8b5cf6',

                textDecoration: 'none',

                fontWeight: '700'
              }}
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

/* Input Style */
const inputStyle = {
  width: '100%',

  padding: '15px 18px',

  borderRadius: '16px',

  border: '1px solid rgba(209,213,219,0.8)',

  background: 'rgba(255,255,255,0.85)',

  color: '#111827',

  fontSize: '15px',

  outline: 'none',

  boxSizing: 'border-box',

  transition: 'all 0.3s ease'
};

export default Register;