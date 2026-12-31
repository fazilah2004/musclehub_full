import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, Calendar, Compass } from 'lucide-react';

// Matches Android DashboardActivity bottom nav: Home, My Workouts, History Workouts, Beginner
export function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const tabs = [
    { label: 'Home', path: '/dashboard', icon: Home },
    { label: 'My Workouts', path: '/workouts', icon: Dumbbell },
    { label: 'History Workouts', path: '/history', icon: Calendar },
    { label: 'Beginner', path: '/beginner-guide', icon: Compass },
  ];

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active =
          pathname === tab.path ||
          (tab.path === '/workouts' && pathname.startsWith('/workouts')) ||
          (tab.path === '/beginner-guide' && pathname.startsWith('/beginner-guide'));
        return (
          <button
            key={tab.path}
            type="button"
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => navigate(tab.path)}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 2} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
