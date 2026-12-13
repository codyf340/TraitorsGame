import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Shield, X } from 'lucide-react';
import { CastleRecruitmentInvite, UserProfile } from '../types';

interface TraitorInvitationModalProps {
  user: UserProfile;
  invite: CastleRecruitmentInvite;
  onRespond: (accept: boolean) => Promise<void>;
  onClose: () => void;
}

export const TraitorInvitationModal: React.FC<TraitorInvitationModalProps> = ({
  user,
  invite,
  onRespond,
  onClose
}) => {
  const [opened, setOpened] = useState(false);
  const [submitting, setSubmitting] = useState<'accept' | 'decline' | null>(null);
  const [result, setResult] = useState<'accepted' | 'declined' | null>(null);

  const handleDecision = async (accept: boolean) => {
    if (submitting) return;
    setSubmitting(accept ? 'accept' : 'decline');
    try {
      await onRespond(accept);
      setResult(accept ? 'accepted' : 'declined');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Secret Traitor Invitation"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-[500px] p-2 bg-[#1A090C] border border-[#8B1A24]/70 rounded-[4px] shadow-[0_32px_90px_rgba(0,0,0,0.95)] relative"
      >
        <div className="rounded-[2px] border border-[#52151C] bg-[#12080A] overflow-hidden relative">
          {!result && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invitation"
              className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-black/65 border border-white/15 text-[#E0B8BC] hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          )}

          {!opened ? (
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/assets/castle_wax_letter.jpg"
                  alt="Crimson wax-sealed Traitor invitation"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12080A] via-[#12080A]/30 to-black/25" />

                <button
                  type="button"
                  onClick={() => setOpened(true)}
                  aria-label="Break wax seal to open Traitor invitation"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full manor-wax-seal flex items-center justify-center shadow-[0_0_44px_rgba(165,24,38,0.85)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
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
                  <p className="text-[11px] font-brand tracking-[0.18em] text-[#E88A93]">
                    Private Delivery &middot; {user.username}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-[#F5ECD9]">
                    A Sealed Letter Under Your Door
                  </h2>
                  <p className="text-xs sm:text-sm text-[#CFA3A8] leading-relaxed">
                    A Traitor was eliminated and the surviving Traitor sent you a private invite. Nobody else knows you got this.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpened(true)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-[3px] bg-[#8B1A24] border border-[#B5313E] hover:bg-[#A3202C] text-[#F5ECD9] text-xs font-brand tracking-[0.12em] transition-colors"
                  >
                    Open Letter
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-[3px] bg-white/[0.04] border border-white/[0.12] text-xs font-medium text-[#D0B0B4] hover:text-[#F5ECD9]"
                  >
                    Decide Later
                  </button>
                </div>
              </div>
            </div>
          ) : result ? (
            <div
              className={`p-8 sm:p-10 text-center space-y-5 relative ${
                result === 'accepted'
                  ? 'bg-gradient-to-b from-[#2A0A10] to-[#110709]'
                  : 'bg-gradient-to-b from-[#10291C] to-[#0A110D]'
              }`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-3 border ${
                  result === 'accepted' ? 'border-[#A12C38]/40' : 'border-[#3B7D59]/40'
                }`}
              />
              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-black/40 border border-white/15">
                  {result === 'accepted' ? (
                    <Flame size={28} className="text-[#EE8791]" />
                  ) : (
                    <Shield size={28} className="text-[#8AD4AA]" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-brand tracking-[0.18em] text-[#D4AF5A]">
                    Decision Locked
                  </p>
                  <h2 className="font-display text-4xl font-bold text-[#F5ECD9]">
                    {result === 'accepted' ? 'You Are Now a Traitor' : 'You Stayed Faithful'}
                  </h2>
                </div>
                <p className="text-sm text-[#DDD3C3] leading-relaxed">
                  {result === 'accepted'
                    ? 'Your role switched to Traitor. You now have access to the private Turret room and night picks.'
                    : 'You turned down the invite and kept your Faithful card.'}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-[3px] manor-gold-button text-xs font-brand tracking-[0.12em]"
                >
                  Return to Game
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 sm:p-10 text-center space-y-5 bg-gradient-to-b from-[#26090E] to-[#110709] relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 border border-[#8B1A24]/40"
              />
              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-black/40 border border-[#A62D3A]">
                  <Flame size={28} className="text-[#EE8791]" />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-brand tracking-[0.18em] text-[#D4AF5A]">
                    Day {invite.day} &middot; Traitor Invitation
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5ECD9]">
                    Join the Traitors?
                  </h2>
                </div>

                <p className="text-sm text-[#E4CDD0] leading-relaxed">
                  The Traitors want you in the Turret. Accept to switch to{' '}
                  <strong className="text-[#F5ECD9]">Traitor</strong> and unlock the secret Turret room, or decline to stay{' '}
                  <strong className="text-[#F5ECD9]">Faithful</strong>.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={!!submitting}
                    onClick={() => handleDecision(true)}
                    className="w-full sm:w-auto px-5 py-3 rounded-[3px] bg-[#8B1A24] border border-[#B5313E] hover:bg-[#A3202C] text-[#F5ECD9] text-xs font-brand tracking-[0.1em] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Flame size={14} />
                    <span>{submitting === 'accept' ? 'Joining...' : 'Accept Invite'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!!submitting}
                    onClick={() => handleDecision(false)}
                    className="w-full sm:w-auto px-5 py-3 rounded-[3px] bg-[#143624] hover:bg-[#1A4730] border border-[#2C6B4B] text-[#D7F0E0] text-xs font-brand tracking-[0.1em] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Shield size={14} />
                    <span>{submitting === 'decline' ? 'Declining...' : 'Stay Faithful'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
