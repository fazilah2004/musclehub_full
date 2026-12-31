import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { UserPlaceholderAvatar } from '../components/BrandIcons';
import { loginApi } from '../services/api';
import { setAppPrefs } from '../utils/storage';
import { isGmail } from '../utils/validation';
import { useToast } from '../context/ToastContext';

// Matches LoginActivity + activity_login.xml
export function LoginPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail) {
      showToast('Please enter email');
      return;
    }
    if (!isGmail(trimmedEmail)) {
      showToast('Only @gmail.com email addresses are allowed');
      return;
    }
    if (!trimmedPassword) {
      showToast('Please enter password');
      return;
    }

    setLoading(true);
    try {
      const data = await loginApi({ email: trimmedEmail, password: trimmedPassword });
      if (data.success) {
        setAppPrefs({
          user_id: String(data.userId),
          user_email: data.userEmail,
          user_name: data.userName,
        });
        showToast('Login successful!');
        navigate('/dashboard', { replace: true });
      } else {
        showToast(data.message || 'Login failed. Please try again.');
      }
    } catch (err) {
      showToast(`Error: ${err.message || 'Network service not available.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="top-bar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="top-bar-title lg">Member Login</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="screen-scroll"
        style={{
          display: 'flex',
          flexDirection: 'column',
          padding: '0 32px 24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 48, marginBottom: 48 }}>
          <UserPlaceholderAvatar size={120} />
        </div>

        <div className="field-group">
          <label htmlFor="login-email" className="field-label">
            Email
          </label>
          <div className="field-underline-wrap">
            <input
              id="login-email"
              type="email"
              className="field-underline"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="field-group" style={{ marginBottom: 16 }}>
          <div className="field-underline-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="field-underline"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="field-eye-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <button
            type="button"
            onClick={() => navigate('/forgot-password')}
            style={{
              color: '#FF8A8A',
              fontSize: 14,
              fontWeight: 700,
              padding: '6px 12px',
            }}
          >
            Forgot Password?
          </button>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 48 }}>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p
            style={{
              marginTop: 28,
              textAlign: 'center',
              fontSize: 14,
              color: '#344054',
            }}
          >
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              style={{ color: '#FF8A8A', fontWeight: 700, fontSize: 14 }}
            >
              Sign Up
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
