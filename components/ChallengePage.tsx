
import React, { useState } from 'react';
import { UserProfile, Houseguest } from '../types';
import { Target, Zap, Lock, RefreshCw, Gift } from 'lucide-react';
import { ReactionGame, MemoryMatchGame, MathGame, WordScrambleGame, DiceGame, EliminationGame, RollUpGame, SpotDifferenceGame, DarkRoomGame, PandorasBoxGame, FallingObjectsGame, AnonymousVoteGame, HouseguestFeudGame, TantrumGame, PowerplayMazeGame } from './BattleArena';
import { PacmanGame } from './PacmanGame';
import { Match3Game } from './Match3Game';
import { EndlessRunnerGame } from './EndlessRunnerGame';
import { WallJumpGame } from './WallJumpGame';
import { BalanceBeamGame } from './BalanceBeamGame';
import { PinballGame } from './PinballGame';
import { BBPinballGame } from './BBPinballGame';
import { MemoryTilesGame } from './MemoryTilesGame';
import { OtevGame } from './OtevGame';
import { HohBalanceGame } from './HohBalanceGame';
import { AmongUsGame } from './AmongUsGame';
import { SlipAndSlideGame } from './games/SlipAndSlideGame';
import { CornholeGame } from './games/CornholeGame';

interface Props {
  currentUser: UserProfile;
  houseguests?: Houseguest[];
  allUsers?: UserProfile[];
  onClaimDaily?: () => void;
  onCompleteChallenge?: (id: string, win: boolean) => void;
}

type CompType = 'reaction' | 'memory' | 'math' | 'word' | 'dice' | 'elimination' | 'rollup' | 'spot_difference' | 'dark_room' | 'pandoras_box' | 'falling_objects' | 'anonymous_vote' | 'houseguest_feud' | 'pacman' | 'match3' | 'tantrum' | 'bull_run' | 'wall_jump' | 'balance_beam' | 'pinball' | 'bb_pinball' | 'memory_tiles' | 'otev' | 'hoh_balance' | 'among_us' | 'powerplay_maze' | 'slip_slide' | 'backyard_toss';

const ChallengePage: React.FC<Props> = ({ currentUser, houseguests, allUsers = [], onClaimDaily }) => {
  const [activeComp, setActiveComp] = useState<CompType | null>(null);
  const [lastScore, setLastScore] = useState<number | null>(null);

  if (currentUser.role !== 'admin') {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <Lock size={64} className="text-bb-muted mx-auto mb-6" />
        <h2 className="text-3xl font-brand text-white uppercase tracking-wider mb-4">Access Denied</h2>
        <p className="text-bb-muted">The Yard is currently restricted to Admin personnel only.</p>
      </div>
    );
  }

  const handleComplete = (score: number, votedId?: string) => {
    setLastScore(score);
    setTimeout(() => {
        setActiveComp(null);
    }, 2000);
  };

  const formatScore = (score: number, type: CompType) => {
    if (type === 'dice') return Math.abs(score).toString();
    if (type === 'elimination') return `${Math.abs(score)} Rounds`;
    if (type === 'rollup' || type === 'pandoras_box' || type === 'falling_objects' || type === 'houseguest_feud' || type === 'pacman' || type === 'match3' || type === 'tantrum' || type === 'bull_run' || type === 'wall_jump' || type === 'balance_beam' || type === 'pinball' || type === 'bb_pinball' || type === 'otev' || type === 'hoh_balance' || type === 'among_us' || type === 'powerplay_maze' || type === 'slip_slide' || type === 'backyard_toss') return `${-score} Points`;
    if (type === 'anonymous_vote') return 'Voted';
    return `${(score / 1000).toFixed(2)}s`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in pb-20 bg-bb-bg p-4 rounded-xl">
        {/* Header */}
        <div className="bg-bb-card rounded-2xl p-8 border border-bb-border text-center relative overflow-hidden shadow-sm">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-bb-accent to-transparent opacity-50"></div>
            <Zap size={48} className="text-bb-accent mx-auto mb-4 drop-shadow-sm" />
            <h2 className="font-brand text-3xl md:text-5xl text-white uppercase tracking-wider mb-2">The Yard</h2>
            <p className="text-bb-yellow text-xs font-black uppercase tracking-[0.3em]">Admin Testing Ground</p>
        </div>

        {activeComp ? (
            <div className="bg-bb-card rounded-2xl p-8 border border-bb-border">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-white font-black uppercase text-xl tracking-widest">Testing: {activeComp}</h3>
                    <button 
                        onClick={() => { setActiveComp(null); setLastScore(null); }}
                        className="text-bb-muted hover:text-white flex items-center gap-2 text-sm uppercase font-black tracking-widest transition-colors"
                    >
                        <RefreshCw size={16} /> Cancel Test
                    </button>
                </div>
                
                <div className="max-w-md mx-auto">
                    {activeComp === 'reaction' && <ReactionGame onComplete={handleComplete} />}
                    {activeComp === 'memory' && <MemoryMatchGame onComplete={handleComplete} />}
                    {activeComp === 'math' && <MathGame onComplete={handleComplete} />}
                    {activeComp === 'word' && <WordScrambleGame onComplete={handleComplete} />}
                    {activeComp === 'dice' && <DiceGame onComplete={handleComplete} />}
                    {activeComp === 'elimination' && <EliminationGame onComplete={handleComplete} />}
                    {activeComp === 'rollup' && <RollUpGame onComplete={handleComplete} />}
                    {activeComp === 'spot_difference' && <SpotDifferenceGame onComplete={handleComplete} />}
                    {activeComp === 'dark_room' && <DarkRoomGame onComplete={handleComplete} />}
                    {activeComp === 'pandoras_box' && <PandorasBoxGame onComplete={handleComplete} />}
                    {activeComp === 'falling_objects' && <FallingObjectsGame onComplete={handleComplete} />}
                    {activeComp === 'houseguest_feud' && <HouseguestFeudGame onComplete={handleComplete} activePlayers={allUsers} />}
                    {activeComp === 'pacman' && <PacmanGame onComplete={handleComplete} />}
                    {activeComp === 'match3' && <Match3Game onComplete={handleComplete} />}
                    {activeComp === 'tantrum' && <TantrumGame onComplete={handleComplete} />}
                    {activeComp === 'bull_run' && <EndlessRunnerGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'wall_jump' && <WallJumpGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'balance_beam' && <BalanceBeamGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'pinball' && <PinballGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'bb_pinball' && <BBPinballGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'memory_tiles' && <MemoryTilesGame onComplete={handleComplete} />}
                    {activeComp === 'otev' && <OtevGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'hoh_balance' && <HohBalanceGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'among_us' && <AmongUsGame onComplete={handleComplete} />}
                    {activeComp === 'powerplay_maze' && <PowerplayMazeGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'slip_slide' && <SlipAndSlideGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'backyard_toss' && <CornholeGame onComplete={(s) => handleComplete(-s)} />}
                    {activeComp === 'anonymous_vote' && <AnonymousVoteGame onComplete={handleComplete} activePlayers={allUsers} userId={currentUser.id} />}
                </div>

                {lastScore !== null && (
                    <div className="mt-8 text-center animate-in fade-in slide-in-from-bottom-4">
                        <div className="text-bb-muted text-sm uppercase font-black tracking-widest mb-2">Final Score</div>
                        <div className="text-4xl font-mono text-bb-yellow drop-shadow-glow">{formatScore(lastScore, activeComp)}</div>
                    </div>
                )}
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    { id: 'reaction', name: 'Quick Draw', desc: 'Reaction time test' },
                    { id: 'memory', name: 'Memory Match', desc: 'Card matching game' },
                    { id: 'math', name: 'Mental Math', desc: 'Speed math problems' },
                    { id: 'word', name: 'Word Scramble', desc: 'Unscramble BB words' },
                    { id: 'dice', name: 'Elimination Dice', desc: 'High roll wins' },
                    { id: 'elimination', name: 'Survival Elimination', desc: 'Click moving target' },
                    { id: 'rollup', name: 'Roll Up The Slop', desc: 'Pick cups to find points' },
                    { id: 'spot_difference', name: 'Spot the Difference', desc: 'Find the different emoji' },
                    { id: 'dark_room', name: 'The Dark Room', desc: 'Find the Veto in the dark' },
                    { id: 'pandoras_box', name: 'Pandora\'s Box', desc: 'Push your luck for points' },
                    { id: 'falling_objects', name: 'Falling Objects', desc: 'Catch the good, dodge the bad' },
                    { id: 'houseguest_feud', name: 'Houseguest Feud', desc: 'Guess top answers' },
                    { id: 'pacman', name: 'Pac-Man Arena', desc: 'Classic maze game' },
                    { id: 'match3', name: 'Match-3 Crush', desc: 'Swap and match emojis' },
                    { id: 'tantrum', name: 'Tantrum Thrower', desc: 'Shake your mouse wildly!' },
                    { id: 'bull_run', name: 'Bull Run', desc: 'Dodge obstacles in 3D perspective' },
                    { id: 'wall_jump', name: 'Wall Jump', desc: 'Jump between walls to avoid spikes' },
                    { id: 'balance_beam', name: 'Balance Beam', desc: 'Keep your balance on a tilting beam' },
                    { id: 'pinball', name: 'Classic Pinball', desc: 'Keep the ball in play and hit targets for points!' },
                    { id: 'bb_pinball', name: 'BB Pinball', desc: 'Launch the ball and aim for the high-scoring holes!' },
                    { id: 'memory_tiles', name: 'Find Color Tiles', desc: 'Memorize the yellow tiles and click them when they hide' },
                    { id: 'otev', name: 'O.T.E.V.', desc: 'Solve riddles and find the right answer before time runs out' },
                    { id: 'hoh_balance', name: 'HOH Balance Survivor', desc: 'Balance on a tilting platform and dodge obstacles' },
                    { id: 'powerplay_maze', name: 'Powerplay Labyrinth', desc: 'Navigate a high-voltage 3D labyrinth' },
                    { id: 'slip_slide', name: 'Slip and Fall', desc: 'Furious tapping to transfer liquid using the slip and slide' },
                    { id: 'backyard_toss', name: 'Backyard Toss', desc: 'Test your accuracy in the classic backyard bean bag toss game.' },
                    { id: 'among_us', name: 'Impostor Escape', desc: 'Complete tasks while avoiding the impostor' },
                    { id: 'anonymous_vote', name: 'Anonymous Vote', desc: 'Vote for the next HOH' },
                ].map(comp => (
                    <div key={comp.id} className="bg-bb-card rounded-2xl p-6 border border-bb-border hover:border-bb-accent/50 transition-all flex flex-col group">
                        <h3 className="text-white font-black uppercase mb-2 tracking-widest group-hover:text-bb-accent transition-colors">{comp.name}</h3>
                        <p className="text-bb-muted text-sm mb-6 flex-1 font-bold">{comp.desc}</p>
                        <button 
                            onClick={() => { setActiveComp(comp.id as CompType); setLastScore(null); }}
                            className="w-full py-3 bg-bb-bg hover:bg-bb-accent text-bb-accent hover:text-black font-black uppercase text-xs tracking-widest rounded-xl transition-all border border-bb-accent/30"
                        >
                            Test Competition
                        </button>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default ChallengePage;
