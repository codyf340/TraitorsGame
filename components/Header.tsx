import React from 'react';
import { LogOut, ArrowLeft } from 'lucide-react';
import { UserProfile } from '../types';
import { AvatarDisplay } from './AvatarDisplay';

interface HeaderProps {
  user: UserProfile;
  onLogout: () => void;
  isAdminView?: boolean;
  onToggleAdminView?: () => void;
  onGoHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  isAdminView = false,
  onToggleAdminView,
  onGoHome
}) => {
  return (
    <header className="sticky top-0 w-full manor-oak-bar border-b border-white/[0.08] z-40 shrink-0">
      <div className="w-full flex items-center justify-between h-16 sm:h-[72px] px-4 sm:px-6 lg:px-10 max-w-[1280px] mx-auto gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => {
            onGoHome?.();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 min-w-0 text-left focus:outline-none group shrink-0 cursor-pointer"
        >
          <span className="w-[132px] sm:w-[158px] aspect-[2/1] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/1796804160462_9dfa2d0e.png"
              alt="Coco's Traitors Manor"
              className="w-full h-auto shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] group-hover:brightness-110 transition-[filter]"
            />
          </span>
          <span className="hidden sm:inline-block h-4 w-px bg-white/[0.1] shrink-0" />
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#B8A58C] tracking-wide shrink-0">
            Season 5
          </span>
        </button>

        {/* Account & Host Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {user.role === 'admin' && onToggleAdminView && (
            <button
              type="button"
              onClick={onToggleAdminView}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all cursor-pointer ${
                isAdminView
                  ? 'border border-[#C9A44C]/60 bg-[#221912] text-[#E5C675]'
                  : 'border border-white/[0.12] bg-white/[0.05] text-[#E6DAC6] hover:border-[#C9A44C]/45 hover:bg-white/[0.08] hover:text-[#F5EDE0]'
              }`}
            >
              {isAdminView ? (
                <>
                  <ArrowLeft size={13} />
                  <span>Back</span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">Manage</span>
                  <span className="hidden sm:inline">Manage Draft</span>
                </>
              )}
            </button>
          )}

          <div className="flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] pl-1 pr-1 sm:pr-3 py-1">
            <div className="w-6 h-6 rounded-full overflow-hidden border border-[#C9A44C]/55 shrink-0 bg-[#1A130F]">
              <AvatarDisplay user={user} className="w-full h-full object-cover" />
            </div>
            <span className="text-xs font-medium text-[#EFE6D7] max-w-[96px] truncate hidden sm:inline">
              {user.username}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#A89882] hover:text-[#F5EDE0] hover:bg-white/[0.05] transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
