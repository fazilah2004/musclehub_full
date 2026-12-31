import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { UserPlaceholderAvatar } from '../components/BrandIcons';
import { signupApi } from '../services/api';
import { isGmail, validatePasswordRule } from '../utils/validation';
import { useToast } from '../context/ToastContext';

// Matches SignupActivity + activity_signup.xml
export function SignupPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const u = username.trim();
    const em = email.trim();
    const pw = password.trim();
    const cpw = confirmPassword.trim();

    if (!u) nextErrors.username = 'Username is required';
    if (!em) {
      nextErrors.email = 'Email is required';
    } else if (!isGmail(em)) {
      nextErrors.email = 'Only @gmail.com email addresses are allowed';
    }
    const pwError = validatePasswordRule(pw);
    if (pwError) nextErrors.password = pwError;
    if (pw !== cpw) nextErrors.confirmPassword = 'Passwords do not match';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const data = await signupApi({ username: u, email: em, password: pw });
      if (data.success) {
        showToast('Signup successful!');
        navigate('/login', { replace: true });
      } else {
        showToast(data.message || 'Signup failed');
      }
    } catch (err) {
      showToast(`Connection failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="top-bar center-title">
        <button
          type="button"
          className="icon-btn icon-btn-back"
          aria-label="Back"
          onClick={() => navigate('/login')}
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="top-bar-title lg">Member Sign Up</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        <div className="screen-scroll" style={{ padding: '0 32px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28, marginBottom: 28 }}>
            <UserPlaceholderAvatar size={116} />
          </div>

          <div className="field-group">
            <label htmlFor="signup-username" className="field-label">
              Username
            </label>
            <div className="field-underline-wrap">
              <input
                id="signup-username"
                type="text"
                className="field-underline"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            {errors.username && <p className="field-error">{errors.username}</p>}
          </div>

          <div className="field-group">
            <label htmlFor="signup-email" className="field-label">
              Email
            </label>
            <div className="field-underline-wrap">
              <input
                id="signup-email"
                type="email"
                className="field-underline"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="field-group">
            <div className="field-underline-wrap">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                className="field-underline"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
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
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <div className="field-group">
            <div className="field-underline-wrap">
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                className="field-underline"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="field-eye-btn"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                onClick={() => setShowConfirm((prev) => !prev)}
              >
                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
          </div>
        </div>

        <div style={{ padding: '12px 32px 24px', flexShrink: 0 }}>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>

          <p
            style={{
              marginTop: 20,
              textAlign: 'center',
              fontSize: 14,
              color: '#344054',
            }}
          >
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              style={{ color: '#FF8A8A', fontWeight: 700, fontSize: 14 }}
            >
              Login
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
