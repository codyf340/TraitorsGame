import React, { useEffect, useRef, useState } from 'react';
import { Trophy, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  onComplete: (score: number) => void;
}

export const HohBalanceGame: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const scoreRef = useRef(0);
  const comboRef = useRef(1);
  
  // Game state refs
  const playerRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const obstaclesRef = useRef<{x: number, y: number, z: number, speed: number, active: boolean}[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const timeRef = useRef(0);
  const difficultyRef = useRef(1);
  const lastFrameRef = useRef(0);
  const reqRef = useRef<number>(0);

  const PLATFORM_RADIUS = 160;
  const PLAYER_RADIUS = 10;
  const OBSTACLE_RADIUS = 15;

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setCombo(1);
    scoreRef.current = 0;
    comboRef.current = 1;
    playerRef.current = { x: 0, y: 0, vx: 0, vy: 0 };
    obstaclesRef.current = [];
    timeRef.current = 0;
    difficultyRef.current = 1;
    lastFrameRef.current = performance.now();
    keysRef.current = {};
    
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
    reqRef.current = requestAnimationFrame(gameLoop);
  };

  const gameOver = () => {
    setGameState('gameover');
    setScore(Math.floor(scoreRef.current));
    if (reqRef.current) cancelAnimationFrame(reqRef.current);
  };

  const gameLoop = (timestamp: number) => {
    if (!lastFrameRef.current) lastFrameRef.current = timestamp;
    const deltaTime = Math.min((timestamp - lastFrameRef.current) / 1000, 0.1); // Cap delta time
    lastFrameRef.current = timestamp;

    timeRef.current += deltaTime;
    const time = timeRef.current;

    // Difficulty Scaling
    difficultyRef.current = 1 + (time / 30);
    const difficulty = difficultyRef.current;

    // Platform Tilt (Unpredictable Lissajous curve)
    const tiltX = Math.sin(time * 1.3) * 6 * difficulty;
    const tiltY = Math.cos(time * 0.8) * 6 * difficulty;

    // Player Input
    let inputX = 0;
    let inputY = 0;
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) inputX -= 1;
    if (keysRef.current['ArrowRight'] || keysRef.current['d']) inputX += 1;
    if (keysRef.current['ArrowUp'] || keysRef.current['w']) inputY -= 1;
    if (keysRef.current['ArrowDown'] || keysRef.current['s']) inputY += 1;

    // Normalize input
    if (inputX !== 0 && inputY !== 0) {
      const len = Math.sqrt(inputX * inputX + inputY * inputY);
      inputX /= len;
      inputY /= len;
    }

    const player = playerRef.current;

    // Apply forces (Tilt pushes player, input counteracts)
    player.vx += (tiltX + inputX * 20) * 0.01;
    player.vy += (tiltY + inputY * 20) * 0.01;

    player.x += player.vx;
    player.y += player.vy;

    // Friction
    player.vx *= 0.95;
    player.vy *= 0.95;

    // Check Fall
    const distFromCenter = Math.sqrt(player.x * player.x + player.y * player.y);
    if (distFromCenter > PLATFORM_RADIUS) {
      gameOver();
      return;
    }

    // Spawn Obstacles
    if (Math.random() < 0.03 * difficulty) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (PLATFORM_RADIUS - OBSTACLE_RADIUS);
      obstaclesRef.current.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        z: 150, // Start high up
        speed: 30 + Math.random() * 20 * difficulty,
        active: true
      });
    }

    // Update Obstacles
    for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
      const obs = obstaclesRef.current[i];
      obs.z -= obs.speed * deltaTime;

      if (obs.z <= 0 && obs.active) {
        obs.active = false;
        // Check hit
        const distToPlayer = Math.sqrt(Math.pow(player.x - obs.x, 2) + Math.pow(player.y - obs.y, 2));
        if (distToPlayer < PLAYER_RADIUS + OBSTACLE_RADIUS) {
          gameOver();
          return;
        } else {
          // Dodged
          comboRef.current += 1;
          setCombo(comboRef.current);
        }
      }

      // Remove old obstacles
      if (obs.z < -50) {
        obstaclesRef.current.splice(i, 1);
      }
    }

    // Update Score
    scoreRef.current += deltaTime * 10 * comboRef.current;

    draw(tiltX, tiltY);

    reqRef.current = requestAnimationFrame(gameLoop);
  };

  const draw = (tiltX: number = 0, tiltY: number = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Draw Platform Background
    ctx.beginPath();
    ctx.arc(cx, cy, PLATFORM_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1917'; // stone-900
    ctx.fill();
    
    // Draw Platform Edge
    ctx.beginPath();
    ctx.arc(cx, cy, PLATFORM_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = '#44403c'; // stone-700
    ctx.lineWidth = 6;
    ctx.stroke();

    // Draw Bubble Level (Center)
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#292524'; // stone-800
    ctx.fill();
    ctx.strokeStyle = '#57534e'; // stone-600
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Tilt Indicator
    ctx.beginPath();
    ctx.arc(cx + tiltX * 2, cy + tiltY * 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444'; // red-500
    ctx.fill();

    // Draw Obstacles
    // Sort by Z so higher objects are drawn last (on top)
    const sortedObstacles = [...obstaclesRef.current].sort((a, b) => b.z - a.z);

    sortedObstacles.forEach(obs => {
      const drawX = cx + obs.x;
      const drawY = cy + obs.y;

      if (obs.active) {
        // Shadow
        ctx.beginPath();
        ctx.arc(drawX, drawY, OBSTACLE_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0, 1 - obs.z / 150)})`;
        ctx.fill();

        // Falling Object
        const scale = Math.max(0.2, obs.z / 50);
        const yOffset = obs.z;
        
        ctx.beginPath();
        ctx.arc(drawX, drawY - yOffset, OBSTACLE_RADIUS * scale, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b'; // amber-500
        ctx.fill();
        ctx.strokeStyle = '#b45309'; // amber-700
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Impact mark
        ctx.beginPath();
        ctx.arc(drawX, drawY, OBSTACLE_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'; // red-500 with opacity
        ctx.fill();
      }
    });

    // Draw Player
    const player = playerRef.current;
    ctx.beginPath();
    ctx.arc(cx + player.x, cy + player.y, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6'; // blue-500
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a'; // blue-900
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Score and Combo
    ctx.fillStyle = 'white';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${Math.floor(scoreRef.current)}`, 20, 40);
    
    ctx.fillStyle = '#10b981'; // emerald-500
    ctx.fillText(`Combo: x${comboRef.current}`, 20, 70);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key] = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  // Initial draw
  useEffect(() => {
    if (gameState === 'start') {
      draw();
    }
  }, [gameState]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 w-full">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="bg-stone-950 rounded-2xl shadow-2xl border-4 border-stone-800 max-w-full h-auto"
        />
        
        {gameState === 'start' && (
          <div className="absolute inset-0 bg-black/80 rounded-2xl flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm">
            <Trophy className="text-amber-500 w-16 h-16 mb-4" />
            <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-2">HOH Balance Survivor</h3>
            <p className="text-stone-300 mb-6 text-sm">
              Use Arrow Keys or WASD to balance on the tilting platform. Dodge falling obstacles to build your combo!
            </p>
            <button
              onClick={startGame}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black py-3 px-8 rounded-full shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-all uppercase tracking-widest hover:scale-105"
            >
              Start Challenge
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 bg-black/90 rounded-2xl flex flex-col items-center justify-center p-6 text-center backdrop-blur-md">
            <h3 className="text-4xl font-black text-red-500 uppercase tracking-widest mb-2">You Fell!</h3>
            <div className="text-white text-2xl mb-1 font-bold">Final Score: <span className="text-amber-500">{score}</span></div>
            <div className="text-stone-400 mb-8 font-bold">Max Combo: x{combo}</div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={startGame}
                className="bg-stone-800 hover:bg-stone-700 text-white font-bold py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 border border-stone-600"
              >
                <RotateCcw size={18} /> Retry
              </button>
              <button
                onClick={() => onComplete(score)}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-3 px-6 rounded-full transition-all shadow-[0_0_15px_rgba(217,119,6,0.4)]"
              >
                Submit Score
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <div className="grid grid-cols-3 gap-2 md:hidden w-full max-w-[250px] mx-auto mt-4">
        <div />
        <button 
          className="bg-stone-800 p-4 rounded-xl active:bg-stone-700 border border-stone-700 flex items-center justify-center shadow-lg"
          onPointerDown={() => keysRef.current['ArrowUp'] = true}
          onPointerUp={() => keysRef.current['ArrowUp'] = false}
          onPointerLeave={() => keysRef.current['ArrowUp'] = false}
        ><ArrowUp className="text-stone-300" /></button>
        <div />
        <button 
          className="bg-stone-800 p-4 rounded-xl active:bg-stone-700 border border-stone-700 flex items-center justify-center shadow-lg"
          onPointerDown={() => keysRef.current['ArrowLeft'] = true}
          onPointerUp={() => keysRef.current['ArrowLeft'] = false}
          onPointerLeave={() => keysRef.current['ArrowLeft'] = false}
        ><ArrowLeft className="text-stone-300" /></button>
        <button 
          className="bg-stone-800 p-4 rounded-xl active:bg-stone-700 border border-stone-700 flex items-center justify-center shadow-lg"
          onPointerDown={() => keysRef.current['ArrowDown'] = true}
          onPointerUp={() => keysRef.current['ArrowDown'] = false}
          onPointerLeave={() => keysRef.current['ArrowDown'] = false}
        ><ArrowDown className="text-stone-300" /></button>
        <button 
          className="bg-stone-800 p-4 rounded-xl active:bg-stone-700 border border-stone-700 flex items-center justify-center shadow-lg"
          onPointerDown={() => keysRef.current['ArrowRight'] = true}
          onPointerUp={() => keysRef.current['ArrowRight'] = false}
          onPointerLeave={() => keysRef.current['ArrowRight'] = false}
        ><ArrowRight className="text-stone-300" /></button>
      </div>
    </div>
  );
};
