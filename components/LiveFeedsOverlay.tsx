import React, { useState, useEffect, useRef } from 'react';
import { Camera, Radio, Mic, Activity, Eye, X, Users } from 'lucide-react';

interface Props {
  onClose: () => void;
}

const LIVE_FEED_CAMS = [
  { id: 1, name: 'Breakfast Room', status: 'LIVE', viewers: 1240 },
  { id: 2, name: 'Round Table', status: 'LIVE', viewers: 890 },
  { id: 3, name: 'Armory', status: 'OFFLINE', viewers: 0 },
  { id: 4, name: 'Manor Library', status: 'LIVE', viewers: 450 },
];

const CHAT_MESSAGES = [
  { user: "ManorFan99", msg: "Did you see that look at breakfast??" },
  { user: "ShieldWatcher", msg: "That alliance is falling apart..." },
  { user: "RoundTable", msg: "They are whispering about who has the shield!" },
  { user: "FaithfulOne", msg: "I think someone is deflecting!" },
  { user: "ScottishCastle", msg: "Tonight's vote is going to be close." },
];

const LiveFeedsOverlay: React.FC<Props> = ({ onClose }) => {
  const [activeCam, setActiveCam] = useState(1);
  const [messages, setMessages] = useState<any[]>(CHAT_MESSAGES);
  const [isGlitching, setIsGlitching] = useState(false);
  const [inputMsg, setInputMsg] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Simulate chat
  useEffect(() => {
    const interval = setInterval(() => {
        const randomMsg = CHAT_MESSAGES[Math.floor(Math.random() * CHAT_MESSAGES.length)];
        setMessages(prev => [...prev.slice(-15), { ...randomMsg, id: Date.now().toString() + '-' + Math.random().toString(36).substring(2) }]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Random glitch effect
  useEffect(() => {
      const glitchInterval = setInterval(() => {
          if (Math.random() > 0.7) {
              setIsGlitching(true);
              setTimeout(() => setIsGlitching(false), 200);
          }
      }, 5000);
      return () => clearInterval(glitchInterval);
  }, []);

  const handleSendMessage = () => {
    if (!inputMsg.trim()) return;
    setMessages(prev => [...prev, { user: "YOU_Vip", msg: inputMsg, id: Date.now().toString() }]);
    setInputMsg("");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col md:flex-row overflow-hidden animate-in fade-in duration-300 p-3 md:p-6 drop-shadow-2xl font-mono">
        {/* Main Feed Area */}
        <div className="flex-1 relative bg-[#090909] flex flex-col border border-gray-950 shadow-2xl md:mr-6 mb-3 md:mb-0 overflow-hidden rounded-3xl">
            {/* Header */}
            <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/90 to-transparent z-20 flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="bg-[#8B0000] text-white text-[9px] font-black px-2.5 py-1 border border-[#E84855]/30 rounded shadow-[0_0_10px_rgba(232,72,85,0.4)] animate-pulse flex items-center gap-1 uppercase tracking-widest">
                        <Activity size={10} /> LIVE FEED
                    </div>
                    <h2 className="text-[#D4AF37] font-serif font-black text-sm tracking-wider uppercase bg-black/70 px-3 py-1.5 rounded-xl border border-[#D4AF37]/20 drop-shadow-md">
                      CAM {activeCam}: {LIVE_FEED_CAMS.find(c => c.id === activeCam)?.name}
                    </h2>
                </div>
                <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center bg-[#8B0000] hover:bg-[#8B0000]/80 border border-[#E84855]/20 text-white transition-all cursor-pointer">
                    <X size={16} />
                </button>
            </div>

            {/* Video Placeholder */}
            <div className="flex-1 relative overflow-hidden flex items-center justify-center">
                {/* Halftone / Gold Stardust Dots */}
                <div className="absolute inset-0 opacity-[0.06] pointer-events-none z-10 mix-blend-screen" style={{ backgroundImage: "radial-gradient(circle, #D4AF37 1px, transparent 1px)", backgroundSize: "8px 8px" }}></div>
                
                {/* Scanlines */}
                <div className="absolute inset-0 pointer-events-none z-10 bg-[url('https://media.giphy.com/media/oEI9uBYSzLpBK/giphy.gif')] opacity-[0.02] mix-blend-overlay"></div>
                <div className="absolute inset-0 pointer-events-none z-10" style={{ background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03))', backgroundSize: '100% 4px, 6px 100%' }}></div>
                
                {/* Glitch Layer */}
                {isGlitching && (
                    <div className="absolute inset-0 z-20 bg-[#D4AF37]/5 mix-blend-difference transform translate-x-1"></div>
                )}

                {/* Content */}
                <div className="text-center opacity-70 p-4">
                    <Eye size={70} className="mx-auto text-[#D4AF37] mb-4 animate-pulse drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]" />
                    <p className="font-serif font-black text-white uppercase tracking-[0.3em] text-xs bg-black/60 px-5 py-2.5 border border-[#8B0000]/60 rounded-xl">Connecting Manor Feed...</p>
                    <p className="font-mono text-[#E84855] font-bold text-[9px] mt-4 tracking-widest bg-black/60 inline-block px-3 py-1 rounded border border-gray-900">POOL MEMBER VIEW</p>
                </div>

                {activeCam === 3 && (
                    <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-10 backdrop-blur-md">
                        <div className="text-center bg-[#100808] border border-[#8B0000]/40 p-8 rounded-3xl shadow-2xl max-w-sm">
                            <p className="text-2xl font-serif font-black text-white uppercase mb-2">Feed Offline</p>
                            <p className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest">We&apos;ll Be Right Back</p>
                            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#8B0000] to-transparent my-4" />
                            <p className="text-[10px] text-gray-500 uppercase tracking-wider leading-relaxed">Players are currently in a mission or at the Round Table.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Cam Selector */}
            <div className="h-24 bg-black border-t border-gray-900 flex items-center gap-3 p-3 overflow-x-auto no-scrollbar">
                {LIVE_FEED_CAMS.map(cam => (
                    <button 
                        key={cam.id}
                        onClick={() => setActiveCam(cam.id)}
                        className={`flex-shrink-0 w-32 h-full border rounded-xl overflow-hidden relative transition-all duration-300 cursor-pointer
                            ${activeCam === cam.id ? 'border-[#D4AF37] bg-[#8B0000]/10 shadow-[0_0_12px_rgba(212,175,55,0.2)]' : 'border-gray-900 bg-black grayscale hover:grayscale-0'}
                        `}
                    >
                        <div className="absolute inset-0 flex items-center justify-center opacity-25">
                            <Camera size={20} className={activeCam === cam.id ? 'text-[#D4AF37]' : 'text-gray-400'} />
                        </div>
                        <div className={`absolute bottom-0 left-0 w-full p-2 border-t border-gray-900/50 ${activeCam === cam.id ? 'bg-[#8B0000]/40' : 'bg-black/60'}`}>
                            <p className={`text-[9px] font-sans font-black uppercase truncate text-center ${activeCam === cam.id ? 'text-[#D4AF37]' : 'text-gray-400'}`}>{cam.name}</p>
                        </div>
                        {cam.status === 'LIVE' && (
                            <div className="absolute top-1.5 left-1.5 w-2 h-2 bg-[#E84855] rounded-full animate-pulse shadow-[0_0_5px_#E84855]"></div>
                        )}
                    </button>
                ))}
            </div>
        </div>

        {/* Chat Sidebar */}
        <div className="w-full md:w-80 bg-black/60 border border-gray-900 shadow-2xl flex flex-col h-1/3 md:h-full rounded-3xl overflow-hidden backdrop-blur-md">
            <div className="p-4 border-b border-gray-900 flex items-center justify-between bg-gradient-to-b from-[#8B0000] to-[#4A0000]">
                <h3 className="font-serif font-black text-sm text-white uppercase tracking-widest drop-shadow-sm">Live Discussion</h3>
                <div className="flex items-center gap-1.5 text-[9px] text-[#D4AF37] uppercase font-bold bg-black/40 px-3 py-1 rounded-full border border-[#D4AF37]/35">
                    <span className="w-1.5 h-1.5 bg-[#E84855] rounded-full animate-pulse"></span>
                    <Users size={10} /> {activeCam === 3 ? '0' : '3,420'}
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs bg-black/20 relative no-scrollbar">
                {messages.map((msg, i) => (
                    <div key={i} className="animate-in slide-in-from-left-2 fade-in duration-200 bg-black/50 border border-gray-900 rounded-xl p-3 text-white hover:border-[#D4AF37]/30 transition-colors">
                        <span className={`font-black uppercase tracking-widest text-[9px] block mb-1 ${msg.user === 'YOU_Vip' ? 'text-[#D4AF37]' : 'text-[#E84855]'}`}>{msg.user}</span>
                        <span className="text-gray-300 font-medium leading-relaxed">{msg.msg}</span>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>

            <div className="p-3.5 border-t border-gray-900 bg-black">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} 
                  className="flex gap-2"
                >
                    <input 
                        type="text" 
                        placeholder="Yell something to the pool..." 
                        value={inputMsg}
                        onChange={(e) => setInputMsg(e.target.value)}
                        className="flex-1 bg-black/60 border border-gray-900 rounded-xl px-3 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-[#D4AF37] placeholder:text-gray-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]"
                    />
                    <button type="submit" className="bg-gradient-to-b from-[#8B0000] to-[#4A0000] border border-[#E84855]/40 text-white hover:brightness-110 px-4.5 py-2 rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-md">
                        <Mic size={14} />
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
};

export default LiveFeedsOverlay;
