import React, { useEffect, useRef, useState } from 'react';
import { Flame, Lock, MessageSquare, ScrollText, Send, X } from 'lucide-react';
import { CastleGameClientView, UserProfile } from '../types';
import { AvatarDisplay } from './AvatarDisplay';

interface CastleChatRoomsProps {
  game: CastleGameClientView;
  currentUserId: string;
  poolMembers: UserProfile[];
  canSeeTurret: boolean;
  canSpeakInHall: boolean;
  canSpeakInTurret: boolean;
  busy: boolean;
  onSendMessage: (channel: 'hall' | 'turret', text: string) => void;
  onCloseMobile?: () => void;
}

const formatTime = (ts: number) => {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
};

export const CastleChatRooms: React.FC<CastleChatRoomsProps> = ({
  game,
  currentUserId,
  poolMembers,
  canSeeTurret,
  canSpeakInHall,
  canSpeakInTurret,
  busy,
  onSendMessage,
  onCloseMobile
}) => {
  const [activeRoom, setActiveRoom] = useState<'hall' | 'turret' | 'log'>('hall');
  const [hallDraft, setHallDraft] = useState('');
  const [turretDraft, setTurretDraft] = useState('');
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const hallMessages = game.messages.filter((m) => m.channel !== 'turret');
  const turretMessages = game.messages.filter((m) => m.channel === 'turret');

  useEffect(() => {
    if (activeRoom === 'turret' && !canSeeTurret) {
      setActiveRoom('hall');
    }
  }, [activeRoom, canSeeTurret]);

  useEffect(() => {
    if (game.phase === 'night_turret' && canSeeTurret) {
      setActiveRoom('turret');
    }
  }, [game.phase, canSeeTurret]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [hallMessages.length, turretMessages.length, activeRoom]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRoom === 'turret') {
      const trimmed = turretDraft.trim();
      if (!trimmed || !canSpeakInTurret) return;
      setTurretDraft('');
      onSendMessage('turret', trimmed);
    } else if (activeRoom === 'hall') {
      const trimmed = hallDraft.trim();
      if (!trimmed || !canSpeakInHall) return;
      setHallDraft('');
      onSendMessage('hall', trimmed);
    }
  };

  const renderSenderAvatar = (senderId: string, senderName: string) => {
    const member = poolMembers.find((m) => m.id === senderId);
    if (member) {
      return (
        <div className="w-6 h-6 rounded-full overflow-hidden border border-white/15 bg-[#18110E] shrink-0 mt-0.5">
          <AvatarDisplay user={member} className="w-full h-full object-cover" />
        </div>
      );
    }
    return (
      <div className="w-6 h-6 rounded-full border border-white/15 bg-[#1E1510] text-[#D4AF5A] flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
        {senderName.slice(0, 2).toUpperCase()}
      </div>
    );
  };

  const isTurret = activeRoom === 'turret';

  return (
    <aside
      className={`rounded-xl border flex flex-col h-full min-h-[480px] max-h-[calc(100dvh-10rem)] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-colors duration-300 ${
        isTurret
          ? 'bg-[#17080B]/85 border-[#9E2A36]/45'
          : 'bg-[#120D0A]/80 border-white/[0.09]'
      }`}
    >
      {/* Sleek Segmented Pill Tabs */}
      <div
        className={`p-2.5 border-b flex items-center gap-1.5 ${
          isTurret ? 'border-[#9E2A36]/25' : 'border-white/[0.07]'
        }`}
      >
        <div className="flex-1 grid grid-cols-3 gap-1 bg-black/35 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveRoom('hall')}
            className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all inline-flex items-center justify-center gap-1 ${
              activeRoom === 'hall'
                ? 'bg-[#281E15] text-[#F5ECD9] shadow-sm border border-[#C9A44C]/40'
                : 'text-[#9A8C7B] hover:text-[#F5ECD9]'
            }`}
          >
            <MessageSquare size={11} className={activeRoom === 'hall' ? 'text-[#D4AF5A]' : ''} />
            <span>Hall</span>
            {hallMessages.length > 0 && (
              <span className="text-[10px] text-[#D4AF5A] tabular-nums">{hallMessages.length}</span>
            )}
          </button>

          {canSeeTurret ? (
            <button
              type="button"
              onClick={() => setActiveRoom('turret')}
              className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all inline-flex items-center justify-center gap-1 ${
                activeRoom === 'turret'
                  ? 'bg-[#451118] text-[#FBECEF] shadow-sm border border-[#C93B47]/60'
                  : 'text-[#BD848A] hover:text-[#F7D7DB]'
              }`}
            >
              <Flame size={11} className="text-[#EE7883]" />
              <span>Turret</span>
              {turretMessages.length > 0 && (
                <span className="text-[10px] text-[#F2A7AF] tabular-nums">
                  {turretMessages.length}
                </span>
              )}
            </button>
          ) : (
            <div className="py-1.5 px-2 rounded-md text-[11px] font-medium text-[#544A40] inline-flex items-center justify-center gap-1 select-none">
              <Lock size={10} />
              <span>Turret</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setActiveRoom('log')}
            className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all inline-flex items-center justify-center gap-1 ${
              activeRoom === 'log'
                ? 'bg-[#281E15] text-[#F5ECD9] shadow-sm border border-[#C9A44C]/40'
                : 'text-[#9A8C7B] hover:text-[#F5ECD9]'
            }`}
          >
            <ScrollText size={11} className={activeRoom === 'log' ? 'text-[#D4AF5A]' : ''} />
            <span>Log</span>
          </button>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close chat"
            className="p-2 rounded-lg bg-white/[0.05] text-[#C8B8A2] hover:text-white lg:hidden"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Subtle Room Header */}
      <div
        className={`px-4 py-2 text-[11px] flex items-center justify-between border-b ${
          isTurret
            ? 'border-[#9E2A36]/20 bg-[#220B0F]/60 text-[#E0B1B6]'
            : 'border-white/[0.05] bg-black/20 text-[#9D8E7C]'
        }`}
      >
        {activeRoom === 'hall' ? (
          <>
            <span>Great Hall &middot; Everyone</span>
            <span className="inline-flex items-center gap-1.5 text-[#9EE0BA] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4E9F72]" />
              Open
            </span>
          </>
        ) : activeRoom === 'turret' ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <Lock size={11} className="text-[#EE7883]" />
              <span>Private Turret &middot; Traitors Only</span>
            </span>
            <span className="text-[#EE7883] font-medium">Secret</span>
          </>
        ) : (
          <>
            <span>Manor Timeline</span>
            <span className="tabular-nums text-[#D4AF5A]">{game.log.length}</span>
          </>
        )}
      </div>

      {/* Message & Timeline Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 custom-scrollbar">
        {activeRoom === 'hall' && (
          <>
            {hallMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2 py-12">
                <MessageSquare size={22} className="text-[#C9A44C]/60" />
                <p className="font-display text-lg font-bold text-[#F5ECD9]">
                  The Great Hall Is Quiet
                </p>
                <p className="text-xs text-[#8E7F6D] leading-relaxed max-w-[210px]">
                  Share suspicions or defend your name before Round Table slates lock.
                </p>
              </div>
            ) : (
              hallMessages.map((msg) => {
                const isMine = msg.senderId === currentUserId;
                return (
                  <div key={msg.id}>
                    {msg.channel === 'system' ? (
                      <div className="text-[11px] text-[#E6C77A] py-1.5 px-3 rounded-lg bg-[#C9A44C]/10 border border-[#C9A44C]/25 text-center leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="flex items-start gap-2.5">
                        {renderSenderAvatar(msg.senderId, msg.senderName)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2 mb-0.5">
                            <span
                              className={`text-[11px] font-semibold truncate ${
                                isMine ? 'text-[#E6C77A]' : 'text-[#F5ECD9]'
                              }`}
                            >
                              {msg.senderName}
                            </span>
                            <span className="text-[10px] text-[#786A5B] tabular-nums shrink-0">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          <div
                            className={`rounded-lg px-3 py-2 text-xs leading-relaxed break-words border ${
                              isMine
                                ? 'bg-[#261D13]/90 border-[#C9A44C]/30 text-[#F5ECD9]'
                                : 'bg-white/[0.04] border-white/[0.07] text-[#DDD3C3]'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={scrollEndRef} />
          </>
        )}

        {activeRoom === 'turret' && canSeeTurret && (
          <>
            {turretMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2 py-12">
                <Flame size={22} className="text-[#EE7883]/70" />
                <p className="font-display text-lg font-bold text-[#FBECEF]">
                  Private Turret Lounge
                </p>
                <p className="text-xs text-[#BA8A90] leading-relaxed max-w-[210px]">
                  Only Traitors can see this room. Plan your votes, night picks, and invitations here.
                </p>
              </div>
            ) : (
              turretMessages.map((msg) => {
                const isMine = msg.senderId === currentUserId;
                return (
                  <div key={msg.id}>
                    {msg.senderId === 'system' ? (
                      <div className="text-[11px] text-[#F5BFC5] py-1.5 px-3 rounded-lg bg-[#8B1A24]/25 border border-[#8B1A24]/45 text-center leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="flex items-start gap-2.5">
                        {renderSenderAvatar(msg.senderId, msg.senderName)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2 mb-0.5">
                            <span className="text-[11px] font-semibold text-[#F4A5AD] truncate">
                              {msg.senderName}
                            </span>
                            <span className="text-[10px] text-[#96686E] tabular-nums shrink-0">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          <div
                            className={`rounded-lg px-3 py-2 text-xs leading-relaxed break-words border ${
                              isMine
                                ? 'bg-[#3A1017]/90 border-[#B83240]/50 text-[#FBECEF]'
                                : 'bg-[#260B10]/80 border-[#6E1A24]/60 text-[#EED9DC]'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={scrollEndRef} />
          </>
        )}

        {activeRoom === 'log' && (
          <>
            {game.log.length === 0 ? (
              <p className="text-xs text-[#8C7D6B] text-center py-12">
                No castle events yet.
              </p>
            ) : (
              <div className="relative pl-4 space-y-3.5 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                {game.log.map((item) => (
                  <div key={item.id} className="relative text-xs leading-relaxed">
                    <span
                      className={`absolute -left-[15px] top-1.5 w-2 h-2 rounded-full ring-2 ring-[#120D0A] ${
                        item.tone === 'traitor'
                          ? 'bg-[#C93B47]'
                          : item.tone === 'faithful'
                            ? 'bg-[#4E9F72]'
                            : item.tone === 'gold'
                              ? 'bg-[#D4AF5A]'
                              : 'bg-[#7A6C5B]'
                      }`}
                    />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#968672] tabular-nums">
                      Day {item.day}
                    </p>
                    <p className="text-[#E3DACB] mt-0.5">{item.text}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Pinned Composer */}
      {activeRoom !== 'log' && (
        <form
          onSubmit={handleSubmit}
          className={`p-3 border-t flex items-center gap-2 ${
            isTurret
              ? 'border-[#9E2A36]/25 bg-[#120608]/80'
              : 'border-white/[0.07] bg-black/30'
          }`}
        >
          <input
            type="text"
            disabled={busy || (isTurret ? !canSpeakInTurret : !canSpeakInHall)}
            value={isTurret ? turretDraft : hallDraft}
            onChange={(e) =>
              isTurret ? setTurretDraft(e.target.value) : setHallDraft(e.target.value)
            }
            placeholder={
              isTurret
                ? canSpeakInTurret
                  ? 'Whisper in the Turret...'
                  : 'Read-only'
                : canSpeakInHall
                  ? 'Speak in the Great Hall...'
                  : 'Spectating'
            }
            maxLength={240}
            className={`flex-1 min-w-0 px-3 py-2 rounded-lg text-xs text-[#F5ECD9] focus:outline-none disabled:opacity-40 transition-colors ${
              isTurret
                ? 'bg-[#240B10] border border-[#8B1A24]/50 placeholder:text-[#96686E] focus:border-[#D45460]'
                : 'bg-white/[0.05] border border-white/[0.1] placeholder:text-[#827362] focus:border-[#C9A44C]'
            }`}
          />
          <button
            type="submit"
            disabled={
              busy ||
              (isTurret
                ? !canSpeakInTurret || !turretDraft.trim()
                : !canSpeakInHall || !hallDraft.trim())
            }
            aria-label={isTurret ? 'Send Turret message' : 'Send Great Hall message'}
            className={`p-2 rounded-lg transition-colors disabled:opacity-35 ${
              isTurret
                ? 'bg-[#8B1A24] border border-[#B02E3B] text-[#F5F2EB] hover:bg-[#A3202C]'
                : 'manor-gold-button'
            }`}
          >
            <Send size={14} />
          </button>
        </form>
      )}
    </aside>
  );
};
