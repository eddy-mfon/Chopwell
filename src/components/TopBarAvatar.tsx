import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useChopwellStore } from '../store/useChopwellStore';

export const TopBarAvatar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useChopwellStore((s) => s.profile);
  const initial = (profile?.name?.trim()?.[0] || 'C').toUpperCase();
  const isProfile = location.pathname.startsWith('/profile');

  return (
    <button
      type="button"
      onClick={() => navigate(isProfile ? '/' : '/profile')}
      aria-label="Profile and settings"
      title="Profile & Settings"
      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all shrink-0 ${
        isProfile
          ? 'bg-[#FACC15] text-[#112A1F] ring-2 ring-[#144D36]'
          : 'bg-[#144D36] text-[#FACC15] hover:opacity-90'
      }`}
    >
      {initial}
    </button>
  );
};
