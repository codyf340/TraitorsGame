import React, { useState } from 'react';
import { Users, Target, Play, Trophy, Shield, Award, Clock, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SCORING } from '../constants';

interface Props {
    scoring?: any;
}

const TutorialPage: React.FC<Props> = ({ scoring: propScoring }) => {
    const scoring = { ...SCORING, ...(propScoring || {}) };
    const [activeTab, setActiveTab] = useState<'draft' | 'prediction'>('draft');

    return (
        <div className="min-h-screen bg-[#090809] pb-20 relative overflow-hidden text-[#F5F0E6]">
            <div className="max-w-4xl mx-auto px-4 pt-8 relative z-10">
                {/* Header */}
                <motion.div 
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-gradient-to-br from-[#141112] to-[#090809] rounded-3xl p-8 border-2 border-[#D4AF37]/70 shadow-[0_15px_40px_rgba(0,0,0,0.9)] text-center relative overflow-hidden mb-10"
                >
                    <div className="relative z-10">
                        <div className="inline-flex items-center justify-center bg-[#8B111C] p-3.5 rounded-2xl border border-[#D4AF37]/50 mb-4">
                            <Play size={24} className="text-[#D4AF37] fill-[#D4AF37]" />
                        </div>
                        <h2 className="font-serif font-black text-4xl md:text-6xl text-[#F5F0E6] uppercase tracking-wider mb-2">
                            HOW TO <span className="text-[#D4AF37]">PLAY</span>
                        </h2>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.25em]">Your Guide to the Traitors USA Season 4 Pool</p>
                    </div>
                </motion.div>

                {/* Navigation Tabs */}
                <div className="flex flex-col sm:flex-row gap-4 mb-10">
                    <TabButton 
                        active={activeTab === 'draft'} 
                        onClick={() => setActiveTab('draft')}
                        icon={<Users size={20} />}
                        label="2-PLAYER DRAFT"
                    />
                    <TabButton 
                        active={activeTab === 'prediction'} 
                        onClick={() => setActiveTab('prediction')}
                        icon={<Target size={20} />}
                        label="WEEKLY PICKS"
                    />
                </div>

                {/* Content Area */}
                <AnimatePresence mode="wait">
                    <motion.div 
                        key={activeTab}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        className="bg-gradient-to-br from-[#141112] to-[#090809] rounded-3xl p-6 md:p-10 border-2 border-[#D4AF37]/50 shadow-[0_15px_40px_rgba(0,0,0,0.9)] relative"
                    >
                        {activeTab === 'draft' && (
                            <div className="space-y-10 relative z-10">
                                <div className="flex items-center gap-5 border-b border-[#D4AF37]/20 pb-6">
                                    <div className="bg-[#8B111C] p-4 rounded-2xl border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
                                        <Users className="text-[#D4AF37]" size={32} />
                                    </div>
                                    <div>
                                        <h3 className="font-serif font-black text-2xl md:text-3xl text-[#F5F0E6] uppercase tracking-wide">YOUR 2 POOL PICKS</h3>
                                        <p className="text-gray-400 font-medium text-sm">Pick 1 female and 1 male player from Season 4.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                    <div className="lg:col-span-7 space-y-6">
                                        <Step 
                                            num="1" 
                                            title="OPEN THE CAST LIST" 
                                            desc={<span>Use the <strong className="text-[#D4AF37]">Home</strong> screen or the <strong className="text-[#D4AF37]">Cast</strong> page to browse all 23 Traitors USA Season 4 players.</span>} 
                                        />
                                        <Step 
                                            num="2" 
                                            title="PICK 1 FEMALE AND 1 MALE" 
                                            desc="Each pool member chooses exactly 1 female player and 1 male player. Every player is unique to one person—if another member already picked someone, they are marked as taken." 
                                        />
                                        <Step 
                                            num="3" 
                                            title="LOCK IN YOUR PICKS" 
                                            desc="Once you select both players, lock in your draft. Your 2 players earn you points every time they win a shield, stay safe, or survive an episode." 
                                        />
                                    </div>

                                    {/* Sidebar Scoring */}
                                    <div className="lg:col-span-5 bg-[#090809]/80 rounded-2xl p-6 border border-[#D4AF37]/30 relative">
                                        <h4 className="text-[#D4AF37] font-black uppercase text-xs tracking-widest mb-5 flex items-center gap-2">
                                            <Trophy size={16} /> DRAFT POINTS
                                        </h4>
                                        <div className="space-y-3">
                                            <ScoreItem label="Player Wins Shield" points={`+${scoring.HOH_WIN}`} icon={<Shield size={18} />} />
                                            <ScoreItem label="Player Wins Save / Twist" points={`+${scoring.VETO_WIN}`} icon={<Award size={18} />} />
                                            <ScoreItem label="Player Survives Episode" points={`+${scoring.SURVIVE_WEEK}`} icon={<Users size={18} />} />
                                            <ScoreItem label="Player Wins Season 4" points={`+${scoring.WINNER}`} icon={<Trophy size={18} />} highlight />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'prediction' && (
                            <div className="space-y-10 relative z-10">
                                <div className="flex items-center gap-5 border-b border-[#D4AF37]/20 pb-6">
                                    <div className="bg-[#8B111C] p-4 rounded-2xl border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
                                        <Target className="text-[#D4AF37]" size={32} />
                                    </div>
                                    <div>
                                        <h3 className="font-serif font-black text-2xl md:text-3xl text-[#F5F0E6] uppercase tracking-wide">WEEKLY EPISODE PICKS</h3>
                                        <p className="text-gray-400 font-medium text-sm">Earn bonus points by guessing what happens each episode.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                    <div className="lg:col-span-7 space-y-6">
                                        <Step 
                                            num="1" 
                                            title="OPEN WEEKLY PICKS" 
                                            desc={<span>Go to <strong className="text-[#D4AF37]">Predict</strong> in the menu to see all open slots for the current episode.</span>} 
                                        />
                                        <Step 
                                            num="2" 
                                            title="MAKE YOUR PICKS" 
                                            desc="Pick who you think will win a Shield, who will be suspected at the Round Table, whether a save or twist will be used, and who will be eliminated." 
                                        />
                                        <Step 
                                            num="3" 
                                            title="LOCK BEFORE DEADLINE" 
                                            desc="Watch the countdown timer at the top of the Weekly Picks page and lock in your choices before the episode airs." 
                                        />
                                    </div>

                                    <div className="lg:col-span-5 bg-[#090809]/80 rounded-2xl p-6 border border-[#D4AF37]/30 relative">
                                        <h4 className="text-[#D4AF37] font-black uppercase text-xs tracking-widest mb-5 flex items-center gap-2">
                                            <Clock size={16} /> WEEKLY PICK POINTS
                                        </h4>
                                        <div className="space-y-3">
                                            <ScoreItem label="Correct Shield Winner" points={`+${scoring.PREDICT_HOH}`} icon={<Shield size={18} />} />
                                            <ScoreItem label="Correct Suspect (Each)" points={`+${scoring.PREDICT_NOMINEE}`} icon={<Target size={18} />} />
                                            <ScoreItem label="Correct Save / Twist Winner" points={`+${scoring.PREDICT_VETO}`} icon={<Award size={18} />} />
                                            <ScoreItem label="Correct Save / Twist Used" points={`+${scoring.PREDICT_RENOM}`} icon={<CheckCircle2 size={18} />} />
                                            <ScoreItem label="Correct Eliminated Player" points={`+${scoring.PREDICT_EVICTION}`} icon={<Users size={18} />} highlight />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
    <button 
        onClick={onClick}
        className={`flex-1 py-4 px-6 rounded-2xl border-2 font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
            active 
                ? 'bg-gradient-to-r from-[#8B111C] to-[#5E0A12] border-[#D4AF37] text-[#F5F0E6] shadow-[0_6px_20px_rgba(139,17,28,0.4)]' 
                : 'bg-[#141112] border-[#D4AF37]/30 text-gray-400 hover:text-[#F5F0E6] hover:border-[#D4AF37]/60'
        }`}
    >
        <div className={`p-1.5 rounded-lg ${active ? 'text-[#D4AF37]' : 'text-gray-400'}`}>
            {icon}
        </div>
        <span className="text-sm">{label}</span>
    </button>
);

const Step = ({ num, title, desc }: { num: string, title: string, desc: React.ReactNode }) => (
    <div className="flex gap-4 items-start">
        <div className="w-11 h-11 rounded-full bg-[#090809] border-2 border-[#D4AF37] flex items-center justify-center font-mono font-black text-lg text-[#D4AF37] shrink-0">
            {num}
        </div>
        <div className="space-y-1">
            <h4 className="text-[#F5F0E6] font-serif font-black uppercase tracking-wide text-lg">{title}</h4>
            <p className="text-gray-400 text-sm font-medium leading-relaxed">
                {desc}
            </p>
        </div>
    </div>
);

const ScoreItem = ({ label, points, icon, highlight }: { label: string, points: string, icon: React.ReactNode, highlight?: boolean }) => (
    <div className={`flex justify-between items-center p-3.5 rounded-xl border ${highlight ? 'bg-[#8B111C]/25 border-[#D4AF37]/60' : 'bg-[#141112] border-[#D4AF37]/20'}`}>
        <div className="flex items-center gap-3">
            <div className="text-[#D4AF37]">
                {icon}
            </div>
            <span className="text-[#F5F0E6] text-xs font-bold leading-none">{label}</span>
        </div>
        <div className="bg-[#090809] text-[#D4AF37] px-2.5 py-1 rounded-lg font-mono font-black text-xs border border-[#D4AF37]/40">
            {points} PTS
        </div>
    </div>
);

export default TutorialPage;
