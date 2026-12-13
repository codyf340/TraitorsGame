import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Shield, X } from 'lucide-react';
import { CastleGameClientView, UserProfile } from '../types';

interface SecretRoleRevealModalProps {
  user: UserProfile;
  game: CastleGameClientView;
  onConfirmReveal: () => Promise<void>;
  onEnterGame: () => void;
  onClose: () => void;
}

export const SecretRoleRevealModal: React.FC<SecretRoleRevealModalProps> = ({
  user,
  game,
  onConfirmReveal,
  onEnterGame,
  onClose
}) => {
  const [opened, setOpened] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!game.myRole) return null;

  const isTraitor = game.myRole === 'traitor';

  const handleBreakSeal = async () => {
    if (submitting) return;
    setSubmitting(true);
    setOpened(true);
    try {
      await onConfirmReveal();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Your Secret Role Assignment"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-[490px] manor-editorial-frame rounded-[4px] relative"
      >
        <div className="manor-frame-rabbet rounded-[2px] overflow-hidden relative bg-[#120C0A]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role letter"
            className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-black/65 border border-white/15 text-[#D6C8B4] hover:text-white transition-colors"
          >
            <X size={16} />
          </button>

          {!opened ? (
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/assets/castle_wax_letter.jpg"
                  alt="Wax-sealed black letter"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120C0A] via-[#120C0A]/30 to-black/25" />

                {/* Interactive Raised Crimson Wax Seal */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleBreakSeal}
                  aria-label="Break wax seal to reveal role"
                  className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full manor-wax-seal flex items-center justify-center shadow-[0_0_40px_rgba(139,26,36,0.75)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-[#E6C77A]/70">
                    <img
                      src="/assets/aistudio/images__33__a5296e92.jpeg"
                      alt=""
                      className="w-full h-full object-cover scale-110"
                    />
                  </div>
                </button>
              </div>

              <div className="px-6 pb-7 pt-3 text-center space-y-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-brand tracking-[0.18em] text-[#D4AF5A]">
                    Private Letter &middot; {user.username}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-[#F5ECD9]">
                    Your Secret Role Is Ready
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A89882] leading-relaxed">
                    Tap the wax seal to open your letter. Make sure nobody is looking at your screen.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleBreakSeal}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-[3px] manor-gold-button text-xs font-brand tracking-[0.12em]"
                  >
                    Open Seal
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-[3px] manor-brass-plaque text-xs font-medium text-[#C8B9A4] hover:text-[#F5ECD9]"
                  >
                    Later
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, rotateY: -12 }}
              animate={{ opacity: 1, rotateY: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={`p-8 sm:p-10 text-center space-y-5 relative ${
                isTraitor
                  ? 'bg-gradient-to-b from-[#2A0A10] via-[#17080B] to-[#0E0607]'
                  : 'bg-gradient-to-b from-[#10291C] via-[#0C1B13] to-[#08100C]'
              }`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-3 border ${
                  isTraitor ? 'border-[#A12C38]/40' : 'border-[#3B7D59]/40'
                }`}
              />

              <div className="relative z-10 space-y-5">
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-full border-2 shadow-lg ${
                    isTraitor
                      ? 'bg-[#1D070B] border-[#C93B47]'
                      : 'bg-[#0C2116] border-[#4B9B70]'
                  }`}
                >
                  {isTraitor ? (
                    <Flame size={28} className="text-[#EE8791]" />
                  ) : (
                    <Shield size={28} className="text-[#8AD4AA]" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-brand tracking-[0.2em] text-[#D4AF5A]">
                    {user.username}, You Are A
                  </p>
                  <h2 className="font-brand text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-[#FCF0C8] via-[#DCBA63] to-[#98722B] leading-tight">
                    {isTraitor ? 'TRAITOR' : 'FAITHFUL'}
                  </h2>
                </div>

                <p className="text-sm text-[#DDD3C3] leading-relaxed">
                  {isTraitor
                    ? 'Stay hidden during the day, mislead the Round Table, and use the private Turret room at night.'
                    : 'Watch for clues, talk in the Great Hall, and vote out both Traitors at the Round Table.'}
                </p>

                {game.hasShield && (
                  <div className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#D4AF5A]/15 border border-[#D4AF5A]/55 px-3.5 py-1.5 text-xs font-medium text-[#F0D388]">
                    <Shield size={13} />
                    <span>You were randomly given The Shield for Day {game.day}</span>
                  </div>
                )}

                {isTraitor && (
                  <div className="rounded-[3px] bg-black/40 border border-[#8B1A24]/60 px-4 py-2.5 text-xs text-[#F2D3D6]">
                    {game.fellowTraitors.length > 0 ? (
                      <span>
                        Partner Traitor:{' '}
                        <strong className="text-[#F5ECD9]">
                          {game.fellowTraitors.map((t) => t.username).join(', ')}
                        </strong>
                      </span>
                    ) : (
                      <span>You are currently the only Traitor. Keep your cover.</span>
                    )}
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={onEnterGame}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-[3px] manor-gold-button text-xs font-brand tracking-[0.12em]"
                  >
                    Enter Castle Game
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-[3px] manor-brass-plaque text-xs font-medium text-[#E5DAC8] hover:text-white"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
