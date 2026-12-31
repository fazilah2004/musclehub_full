import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, ChevronRight, TrendingUp } from 'lucide-react';
import { DumbbellBrandIcon, UserPlaceholderAvatar } from '../components/BrandIcons';
import { BottomNav } from '../components/BottomNav';
import { clearUserSession, getAppPrefs, isPremiumUser } from '../utils/storage';
import { resolveProfileImageUrl } from '../services/api';

// Matches DashboardActivity + activity_dashboard.xml
export function DashboardPage() {
  const navigate = useNavigate();
  const prefs = getAppPrefs();
  const userName = prefs.user_name || 'User';
  const userEmail = prefs.user_email || 'user@musclehub.com';
  const avatarUrl = resolveProfileImageUrl(prefs.profile_image);

  const handleLogout = (e) => {
    e.stopPropagation();
    clearUserSession();
    navigate('/login', { replace: true });
  };

  const handleAiCardClick = () => {
    if (isPremiumUser()) {
      navigate('/equipment-ai');
    } else {
      navigate('/subscription');
    }
  };

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ paddingBottom: 28 }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px 24px 0',
          }}
        >
          <h1
            style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#121926',
              letterSpacing: '-0.02em',
            }}
          >
            Welcome Back
          </h1>
          <button
            type="button"
            className="icon-btn"
            aria-label="Profile settings"
            onClick={() => navigate('/profile')}
          >
            <Settings size={22} color="#121926" />
          </button>
        </div>

        {/* User Profile Card (#FFF5F5) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/profile')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/profile')}
          className="card-clickable"
          style={{
            margin: '18px 24px 0',
            background: '#FFF5F5',
            borderRadius: 16,
            border: '1px solid #FBEAEA',
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <UserPlaceholderAvatar size={48} src={avatarUrl} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: '#121926',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {userName}
            </p>
            <p
              style={{
                fontSize: 13,
                color: '#98A2B3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF8A8A',
            }}
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* BMI Calculator Hero Card */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate('/bmi')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('/bmi')}
          className="card-clickable"
          style={{
            margin: '20px 24px 0',
            height: 184,
            background: '#FF8A8A',
            borderRadius: 16,
            padding: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            boxShadow: 'var(--shadow-coral)',
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              minWidth: 64,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <TrendingUp size={30} strokeWidth={2.4} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>BMI Calculator</h2>
            <p style={{ fontSize: 15, color: '#F5EAEA', marginTop: 4, lineHeight: 1.35 }}>
              Calculate your body mass index
            </p>
          </div>
          <ChevronRight size={30} color="#FFFFFF" />
        </div>

        {/* Motivational Slogan */}
        <p
          style={{
            marginTop: 36,
            textAlign: 'center',
            fontSize: 20,
            fontWeight: 800,
            color: '#121926',
          }}
        >
          Build don&apos;t quit.
        </p>

        {/* Quick Actions */}
        <p
          style={{
            margin: '32px 24px 0',
            fontSize: 14,
            color: '#98A2B3',
            fontWeight: 500,
          }}
        >
          Quick Actions
        </p>

        {/* Ask Equipment AI Card */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleAiCardClick}
          onKeyDown={(e) => e.key === 'Enter' && handleAiCardClick()}
          className="card-clickable"
          style={{
            margin: '14px 24px 0',
            minHeight: 170,
            background: '#F9FAFB',
            borderRadius: 16,
            border: '1px solid #F2F4F7',
            padding: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div
            style={{
              width: 88,
              height: 74,
              minWidth: 88,
              background: '#FFF0F0',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DumbbellBrandIcon size={50} color="#FF8A8A" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ fontSize: 19, fontWeight: 700, color: '#121926' }}>
              Ask Equipment AI ✨
            </h3>
            <p style={{ fontSize: 14, color: '#98A2B3', marginTop: 4, lineHeight: 1.4 }}>
              Get Equipment &amp; Names Instantly
            </p>
            {isPremiumUser() && (
              <span
                style={{
                  display: 'inline-block',
                  marginTop: 8,
                  background: '#DCFCE7',
                  color: '#15803D',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: 999,
                }}
              >
                Premium Active
              </span>
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
