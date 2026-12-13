import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';

interface ComingSoonPageProps {
  onAdminLogin: (adminUser: UserProfile) => void;
}

export const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
  onAdminLogin
}) => {
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername.trim() || !adminPassword) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminUsername.trim(),
          password: adminPassword
        })
      });

      if (!response.ok) {
        setErrorMsg('Invalid username or password.');
        setIsSubmitting(false);
        return;
      }

      const verifiedUser: UserProfile = await response.json();
      if (verifiedUser.role !== 'admin') {
        setErrorMsg('Access denied: account does not have admin privileges.');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setShowAdminModal(false);
      onAdminLogin(verifiedUser);
    } catch (err) {
      console.error('Admin authentication error:', err);
      setErrorMsg('Authentication error. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col justify-between items-center p-6 sm:p-10">
      {/* Top Header Brand */}
      <header className="w-full max-w-4xl flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-sm font-bold text-[#D4AF37]">
            👁
          </div>
          <span className="font-bold tracking-wider uppercase text-xs text-neutral-300">
            Big Cocos: PowerPlay
          </span>
        </div>
        <span className="text-xs text-neutral-500 font-mono">
          Season Ended
        </span>
      </header>

      {/* Main Center Message */}
      <main className="w-full max-w-xl text-center py-16 sm:py-24 space-y-6">
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Thanks For Playing 😁
          </h1>

          <div className="h-0.5 w-16 bg-[#D4AF37] mx-auto opacity-80" />

          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#D4AF37]">
            See You In 2027 🇨🇦👁
          </h2>
        </div>

        <p className="text-neutral-400 text-sm sm:text-base max-w-md mx-auto leading-relaxed pt-2">
          The season has officially wrapped up. Thank you to everyone who joined the fantasy league this year!
        </p>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#1a1a1a] pt-6 pb-2 text-xs text-neutral-500">
        <span>© 2026 Big Cocos: PowerPlay</span>

        <button
          onClick={() => {
            setErrorMsg('');
            setAdminUsername('');
            setAdminPassword('');
            setShowAdminModal(true);
          }}
          className="text-neutral-500 hover:text-neutral-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer py-1 px-2 rounded hover:bg-[#161616]"
        >
          <Lock size={12} />
          <span>Admin Portal</span>
        </button>
      </footer>

      {/* Admin Login Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141414] border border-[#2a2a2a] rounded-xl p-6 shadow-2xl text-left">
            <div className="flex items-center justify-between border-b border-[#222] pb-3 mb-4">
              <div className="flex items-center gap-2 text-white font-semibold text-sm">
                <Lock size={14} className="text-[#D4AF37]" />
                <span>Admin Login</span>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="text-neutral-400 hover:text-white text-xs px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => {
                    setAdminUsername(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Admin username"
                  autoFocus
                  required
                  className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded-lg p-2.5 text-sm outline-none focus:border-[#D4AF37] transition-colors placeholder:text-neutral-600"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Password"
                    required
                    className="w-full bg-[#0a0a0a] border border-[#2a2a2a] text-white rounded-lg p-2.5 pr-10 text-sm outline-none focus:border-[#D4AF37] transition-colors placeholder:text-neutral-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-2.5 bg-red-950/40 border border-red-900/60 rounded-lg flex items-center gap-2 text-red-300 text-xs">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-2.5 bg-[#222] hover:bg-[#2a2a2a] text-neutral-300 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !adminUsername.trim() || !adminPassword}
                  className="flex-1 py-2.5 bg-[#D4AF37] hover:bg-[#c49f2f] text-black font-bold text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Logging In...' : 'Log In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
