import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { resetPasswordApi } from '../services/api';
import { isGmail, isValidEmail, validatePasswordRule } from '../utils/validation';
import { useToast } from '../context/ToastContext';

// Matches ForgotPasswordActivity + activity_forgot_password.xml
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const em = email.trim();
    const np = newPassword.trim();
    const cp = confirmPassword.trim();

    if (!em || !isValidEmail(em)) {
      nextErrors.email = 'Please enter a valid email';
    } else if (!isGmail(em)) {
      nextErrors.email = 'Only @gmail.com email addresses are allowed';
    }

    const pwError = validatePasswordRule(np);
    if (pwError) nextErrors.newPassword = pwError;

    if (np !== cp) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const data = await resetPasswordApi({
        email: em,
        new_password: np,
        confirm_password: cp,
      });
      showToast(data.message || 'Password reset successfully!');
      if (data.success) {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      showToast(`Error: ${err.message || 'Failed to reset password'}`);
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
          onClick={() => navigate('/login')}
        >
          <ArrowLeft size={22} />
        </button>
        <h2 className="top-bar-title lg">Forgot Password</h2>
      </div>

      <form onSubmit={handleSubmit} className="screen-scroll" style={{ padding: '40px 32px 32px' }}>
        <div className="field-group">
          <div className="field-underline-wrap">
            <input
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

        <div className="field-group" style={{ marginTop: 28 }}>
          <div className="field-underline-wrap">
            <input
              type={showNew ? 'text' : 'password'}
              className="field-underline"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="field-eye-btn"
              aria-label={showNew ? 'Hide password' : 'Show password'}
              onClick={() => setShowNew((prev) => !prev)}
            >
              {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.newPassword && <p className="field-error">{errors.newPassword}</p>}
        </div>

        <div className="field-group" style={{ marginTop: 28 }}>
          <div className="field-underline-wrap">
            <input
              type={showConfirm ? 'text' : 'password'}
              className="field-underline"
              placeholder="Confirm New Password"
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

        <button type="submit" className="btn-primary" style={{ marginTop: 32 }} disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}
