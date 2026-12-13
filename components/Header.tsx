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
    <header className="sticky top-0 w-full manor-oak-bar border-b border-[#3A2B1B] z-40 shrink-0">
      <div className="w-full flex items-center justify-between h-[76px] sm:h-[92px] px-4 sm:px-6 lg:px-10 max-w-[1280px] mx-auto gap-4">
        {/* Unobstructed Brand Logo */}
        <button
          type="button"
          onClick={() => {
            onGoHome?.();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 min-w-0 text-left focus:outline-none group shrink-0"
        >
          <span className="w-[152px] sm:w-[196px] md:w-[218px] aspect-[2/1] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/1796804160462_9dfa2d0e.png"
              alt="Coco's Traitors Manor"
              className="w-full h-auto shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] group-hover:brightness-110 transition-[filter]"
            />
          </span>
          <span className="hidden sm:inline-block h-5 w-px bg-[#443320] shrink-0" />
          <span className="hidden sm:inline text-[11px] font-medium text-[#B8A58C] shrink-0">
            Season 5
          </span>
        </button>

        {/* Compact Account & Admin Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          {user.role === 'admin' && onToggleAdminView && (
            <button
              type="button"
              onClick={onToggleAdminView}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] text-xs font-medium transition-colors ${
                isAdminView
                  ? 'border border-[#6B522A] bg-[#221912] text-[#E5C675]'
                  : 'border border-[#453520] bg-[#1A130F] text-[#E6DAC6] hover:border-[#8F6F36] hover:text-[#F5EDE0]'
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

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#594429] shrink-0 bg-[#1A130F]">
              <AvatarDisplay user={user} className="w-full h-full object-cover" />
            </div>
            <span className="text-xs font-medium text-[#EFE6D7] max-w-[96px] truncate hidden sm:inline">
              {user.username}
            </span>
          </div>

          <span className="hidden sm:inline-block h-4 w-px bg-[#3A2B1B]" />

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A89882] hover:text-[#F5EDE0] transition-colors"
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
