// API client connected directly to the XAMPP PHP backend at /musclehub/*
// Configured with Vite dev proxy in vite.config.js to avoid CORS errors.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/musclehub';

async function postJson(endpoint, body) {
  const response = await fetch(`${BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Request failed (Code: ${response.status})`);
  }
  return response.json();
}

export function loginApi({ email, password }) {
  return postJson('login.php', { email, password });
}

export function signupApi({ username, email, password }) {
  return postJson('signup.php', { username, email, password });
}

export function resetPasswordApi({ email, new_password, confirm_password }) {
  return postJson('reset_password.php', {
    email,
    new_password,
    confirm_password,
  });
}

export function getProfileApi(id) {
  return postJson('get_profile_api.php', { id: String(id) });
}

export async function updateProfileApi({ id, full_name, email, imageFile }) {
  if (imageFile) {
    const formData = new FormData();
    formData.append('id', String(id));
    formData.append('full_name', full_name);
    formData.append('email', email);
    formData.append('profile_image', imageFile);

    const response = await fetch(`${BASE_URL}/profile_api.php`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Upload failed (Code: ${response.status})`);
    }
    return response.json();
  }

  return postJson('profile_api.php', {
    id: String(id),
    full_name,
    email,
  });
}

export function resolveProfileImageUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  return `${BASE_URL}/${relativePath.replace(/^\/+/, '')}`;
}
