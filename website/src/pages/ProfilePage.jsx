import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Camera } from 'lucide-react';
import { AppLogoCircle } from '../components/BrandIcons';
import { getProfileApi, resolveProfileImageUrl, updateProfileApi } from '../services/api';
import { getAppPrefs, setAppPrefs } from '../utils/storage';
import { isValidEmail } from '../utils/validation';
import { useToast } from '../context/ToastContext';

// Matches ProfileActivity + activity_profile.xml
export function ProfilePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const fileInputRef = useRef(null);

  const prefs = getAppPrefs();
  const userId = prefs.user_id || '1';

  const [fullName, setFullName] = useState(prefs.user_name || '');
  const [email, setEmail] = useState(prefs.user_email || '');
  const [previewUrl, setPreviewUrl] = useState(resolveProfileImageUrl(prefs.profile_image));
  const [selectedFile, setSelectedFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await getProfileApi(userId);
        if (!active) return;
        if (res.success && res.user) {
          setFullName(res.user.username || '');
          setEmail(res.user.email || '');
          const resolved = resolveProfileImageUrl(res.user.profile_image);
          if (resolved) setPreviewUrl(resolved);
          setAppPrefs({
            user_name: res.user.username || prefs.user_name,
            user_email: res.user.email || prefs.user_email,
            profile_image: res.user.profile_image || prefs.profile_image,
          });
        }
      } catch {
        // Fallback silently to cached prefs
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    const name = fullName.trim();
    const em = email.trim();
    if (!name || !em) {
      showToast('Please fill all fields');
      return;
    }
    if (!isValidEmail(em)) {
      showToast('Invalid email address');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfileApi({
        id: userId,
        full_name: name,
        email: em,
        imageFile: selectedFile,
      });
      if (res.success) {
        const updatedPrefs = {
          user_name: res.user?.username || name,
          user_email: res.user?.email || em,
        };
        if (res.profile_image) {
          updatedPrefs.profile_image = res.profile_image;
        }
        setAppPrefs(updatedPrefs);
        setSelectedFile(null);
        showToast('Profile updated successfully!');
      } else {
        showToast(res.message || 'Update failed');
      }
    } catch {
      showToast('Network error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell surface">
      <div className="top-bar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={22} color="#121926" />
        </button>
        <h2 className="top-bar-title">Profile</h2>
      </div>

      <div className="screen-scroll" style={{ padding: '16px 24px 24px' }}>
        {/* App Logo Card */}
        <div
          className="card"
          style={{
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative' }}>
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Profile"
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '4px solid #FFF0F0',
                }}
              />
            ) : (
              <AppLogoCircle size={120} />
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile image"
              style={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: '#FF6B6B',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(255, 107, 107, 0.35)',
              }}
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              style={{ display: 'none' }}
            />
          </div>
          <p
            style={{
              marginTop: 16,
              fontSize: 18,
              fontWeight: 800,
              color: '#121926',
              letterSpacing: '0.04em',
            }}
          >
            MUSCLE HUB
          </p>
        </div>

        <h3
          style={{
            marginTop: 36,
            fontSize: 18,
            fontWeight: 800,
            color: '#121926',
          }}
        >
          Personal Information
        </h3>

        <div style={{ marginTop: 22 }}>
          <label
            htmlFor="profile-fullname"
            style={{ fontSize: 12, color: '#98A2B3', fontWeight: 500 }}
          >
            Full Name
          </label>
          <input
            id="profile-fullname"
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="card"
            style={{
              width: '100%',
              height: 56,
              marginTop: 8,
              padding: '0 16px',
              fontSize: 16,
              color: '#121926',
              outline: 'none',
              borderRadius: 18,
            }}
          />
        </div>

        <div style={{ marginTop: 22 }}>
          <label
            htmlFor="profile-email"
            style={{ fontSize: 12, color: '#98A2B3', fontWeight: 500 }}
          >
            Email
          </label>
          <input
            id="profile-email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="card"
            style={{
              width: '100%',
              height: 56,
              marginTop: 8,
              padding: '0 16px',
              fontSize: 16,
              color: '#121926',
              outline: 'none',
              borderRadius: 18,
            }}
          />
        </div>
      </div>

      <div style={{ padding: '12px 24px 28px', flexShrink: 0 }}>
        <button
          type="button"
          className="btn-primary tall dark-coral"
          onClick={handleSave}
          disabled={saving}
        >
          <Check size={20} strokeWidth={2.6} />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
}
