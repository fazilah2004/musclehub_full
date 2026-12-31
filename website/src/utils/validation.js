// Shared password/email validators matching Android Login/Signup/ForgotPassword & PHP backend rules

export function isGmail(email) {
  return email.trim().endsWith('@gmail.com');
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePasswordRule(password) {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  if (!/^[a-zA-Z0-9]{6,}$/.test(password)) {
    return 'Password must contain only letters and numbers, no dots or special characters';
  }
  if (!/^[a-zA-Z]/.test(password)) {
    return 'Password must start with a letter';
  }
  return '';
}

export function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
