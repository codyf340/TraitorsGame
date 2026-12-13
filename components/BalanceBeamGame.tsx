import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Play, RotateCcw, ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  onComplete: (score: number) => void;
}

export const BalanceBeamGame: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Game state refs for the loop
  const gameRef = useRef({
    tilt: 0, // -1 to 1
    position: 0, // -100 to 100 (offset from center)
    velocity: 0,
    tiltVelocity: 0,
    startTime: 0,
    lastTime: 0,
    keys: { left: false, right: false },
    difficulty: 1,
  });

  const startGame = () => {
    gameRef.current = {
      tilt: 0,
      position: 0,
      velocity: 0,
      tiltVelocity: 0,
      startTime: Date.now(),
      lastTime: Date.now(),
      keys: { left: false, right: false },
      difficulty: 1,
    };
    setScore(0);
    setGameState('playing');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') gameRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') gameRef.current.keys.right = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') gameRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') gameRef.current.keys.right = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (gameState !== 'playing') return;

    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = () => {
      const now = Date.now();
      const dt = (now - gameRef.current.lastTime) / 1000;
      gameRef.current.lastTime = now;

      // Increase difficulty over time
      gameRef.current.difficulty += dt * 0.05;

      // Random wind/tilt force
      const wind = (Math.random() - 0.5) * 2 * gameRef.current.difficulty * dt;
      gameRef.current.tiltVelocity += wind;

      // Gravity force based on tilt
      gameRef.current.tiltVelocity += gameRef.current.tilt * 2 * dt;

      // User input force
      const force = 4 * dt;
      if (gameRef.current.keys.left) gameRef.current.tiltVelocity -= force;
      if (gameRef.current.keys.right) gameRef.current.tiltVelocity += force;

      // Friction
      gameRef.current.tiltVelocity *= 0.98;

      // Apply velocity
      gameRef.current.tilt += gameRef.current.tiltVelocity * dt;

      // Update score
      const newScore = Math.floor((now - gameRef.current.startTime) / 100);
      setScore(newScore);

      // Check game over
      if (Math.abs(gameRef.current.tilt) > 1.2) {
        setGameState('gameover');
        if (newScore > highScore) setHighScore(newScore);
        onComplete(newScore);
        return;
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2 + 50;
      const beamWidth = 300;
      const beamHeight = 20;

      // Draw background
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw beam supports
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(centerX - 100, centerY + 100);
      ctx.lineTo(centerX, centerY);
      ctx.lineTo(centerX + 100, centerY + 100);
      ctx.stroke();

      // Draw Beam
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(gameRef.current.tilt * 0.5); // Scale tilt for visual

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-beamWidth / 2, -beamHeight / 2, beamWidth, beamHeight);
      ctx.strokeStyle = '#92400e';
      ctx.strokeRect(-beamWidth / 2, -beamHeight / 2, beamWidth, beamHeight);

      // Draw Character (Emoji)
      ctx.font = '40px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('🤸', 0, -beamHeight / 2);

      ctx.restore();

      // UI Text
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`BALANCE: ${Math.max(0, 100 - Math.abs(gameRef.current.tilt * 80)).toFixed(0)}%`, 20, 40);

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, onComplete, highScore]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-stone-950 rounded-3xl border border-stone-800 shadow-2xl overflow-hidden relative">
      <div className="absolute top-4 right-6 flex flex-col items-end">
        <div className="text-stone-500 text-[10px] uppercase tracking-widest font-bold">High Score</div>
        <div className="text-amber-500 font-mono text-xl">{highScore}</div>
      </div>

      <div className="mb-6 text-center">
        <h2 className="text-2xl font-brand text-white uppercase tracking-tighter">Balance Beam</h2>
        <p className="text-stone-500 text-xs uppercase tracking-widest">Stay centered to survive</p>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="rounded-2xl border-2 border-stone-800 bg-stone-900 shadow-inner"
        />

        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/80 backdrop-blur-sm rounded-2xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center p-8"
            >
              <div className="w-20 h-20 bg-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-900/20">
                <Play size={40} className="text-white fill-current ml-1" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 uppercase italic">Ready?</h3>
              <p className="text-stone-400 text-sm mb-8 max-w-[200px] mx-auto">
                Use <span className="text-amber-500 font-bold">LEFT/RIGHT</span> keys to keep the gymnast balanced.
              </p>
              <button
                onClick={startGame}
                className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-amber-500 transition-colors uppercase text-sm tracking-widest"
              >
                Start Game
              </button>
            </motion.div>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/90 backdrop-blur-md rounded-2xl animate-in fade-in duration-500">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center"
            >
              <div className="text-red-500 uppercase font-black text-5xl mb-2 tracking-tighter italic">Wipeout!</div>
              <div className="flex items-center justify-center gap-2 mb-8">
                <Trophy size={20} className="text-amber-500" />
                <span className="text-stone-300 uppercase text-sm tracking-widest font-bold">Score:</span>
                <span className="text-white font-mono text-2xl">{score}</span>
              </div>
              <button
                onClick={startGame}
                className="flex items-center gap-2 px-8 py-4 bg-white text-black font-black rounded-full hover:bg-red-500 hover:text-white transition-all uppercase tracking-widest text-sm shadow-xl"
              >
                <RotateCcw size={18} /> Try Again
              </button>
            </motion.div>
          </div>
        )}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 w-full max-w-[400px]">
        <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 flex items-center gap-4">
          <div className="w-10 h-10 bg-stone-800 rounded-lg flex items-center justify-center text-amber-500">
            <ArrowLeft size={20} />
          </div>
          <div>
            <div className="text-[10px] text-stone-500 uppercase font-bold">Tilt Left</div>
            <div className="text-white text-xs font-bold">A / Left Key</div>
          </div>
        </div>
        <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 flex items-center gap-4">
          <div className="w-10 h-10 bg-stone-800 rounded-lg flex items-center justify-center text-amber-500">
            <ArrowRight size={20} />
          </div>
          <div>
            <div className="text-[10px] text-stone-500 uppercase font-bold">Tilt Right</div>
            <div className="text-white text-xs font-bold">D / Right Key</div>
          </div>
        </div>
      </div>

      {gameState === 'playing' && (
        <div className="mt-6 w-full max-w-[400px] bg-stone-900 h-2 rounded-full overflow-hidden border border-stone-800">
          <motion.div
            className="h-full bg-amber-500"
            initial={{ width: "0%" }}
            animate={{ width: `${Math.min(100, score / 5)}%` }}
          />
        </div>
      )}
    </div>
  );
};
