import React from 'react';

// Matches Android drawable/img.png (coral outlined diagonal dumbbell)
export function DumbbellBrandIcon({ size = 120, color = '#FF8A8A', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={style}
      aria-label="Muscle Hub Logo"
    >
      <g
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="rotate(-45 60 60)"
      >
        <line x1="16" y1="60" x2="26" y2="60" />
        <line x1="94" y1="60" x2="104" y2="60" />
        <line x1="44" y1="60" x2="76" y2="60" />
        <rect x="26" y="42" width="10" height="36" rx="5" />
        <rect x="36" y="34" width="10" height="52" rx="5" />
        <rect x="74" y="34" width="10" height="52" rx="5" />
        <rect x="84" y="42" width="10" height="36" rx="5" />
      </g>
    </svg>
  );
}

// Matches Android drawable/ic_app_logo.xml (pink circle + red dumbbell)
export function AppLogoCircle({ size = 120 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Muscle Hub App Logo"
    >
      <circle cx="60" cy="60" r="50" fill="#FFF0F0" />
      <g stroke="#FF4B4B" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M45,75 L75,45" />
        <path d="M38,62 C35,65 35,70 38,73 C41,76 46,76 49,73 L53,69 C56,66 56,61 53,58 C50,55 45,55 42,58 Z" />
        <path d="M67,47 C64,50 64,55 67,58 C70,61 75,61 78,58 L82,54 C85,51 85,46 82,43 C79,40 74,40 71,43 Z" />
      </g>
    </svg>
  );
}

// Matches Android drawable/ic_user_placeholder.xml
export function UserPlaceholderAvatar({ size = 120, src }) {
  if (src) {
    return (
      <img
        src={src}
        alt="Profile avatar"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          background: '#FFF0F0',
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="User avatar"
      style={{ flexShrink: 0 }}
    >
      <circle cx="60" cy="60" r="50" fill="#FFF0F0" />
      <path
        d="M60,62c-7.73,0 -14,-6.27 -14,-14s6.27,-14 14,-14 14,6.27 14,14 -6.27,14 -14,14zM60,66c10.67,0 32,5.33 32,16v4H28v-4c0,-10.67 21.33,-16 32,-16z"
        fill="#FF8A8A"
      />
    </svg>
  );
}
