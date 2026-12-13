import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Check, Skull, Zap, Power, Fingerprint, Heart } from 'lucide-react';

interface Props {
  onComplete: (score: number) => void;
}

const MAP_WIDTH = 600;
const MAP_HEIGHT = 400;
const PLAYER_SIZE = 16;
const IMPOSTOR_SIZE = 16;
const TASK_SIZE = 24;

interface Point {
  x: number;
  y: number;
}

interface Task extends Point {
  id: number;
  completed: boolean;
  progress: number; // 0 to 100
  name: string;
}

export const AmongUsGame: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'won' | 'lost'>('start');
  const [score, setScore] = useState(0);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lightsOut, setLightsOut] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lives, setLives] = useState(3);
  
  const playerRef = useRef<Point>({ x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 });
  const impostorRef = useRef<Point>({ x: 50, y: 50 });
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const touchMoveRef = useRef<{ dx: number, dy: number }>({ dx: 0, dy: 0 });
  const isTouchingUseRef = useRef(false);
  const tasksRef = useRef<Task[]>([]);
  const lightsOutRef = useRef(false);
  const startTimeRef = useRef(0);
  const frameRef = useRef(0);
  const livesRef = useRef(3);

  const initGame = () => {
    playerRef.current = { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 };
    impostorRef.current = { x: 50, y: 50 };
    livesRef.current = 3;
    setLives(3);
    touchMoveRef.current = { dx: 0, dy: 0 };
    setTouchPos({ x: 0, y: 0 });
    isTouchingUseRef.current = false;
    
    const newTasks: Task[] = [
      { id: 1, x: 100, y: 100, completed: false, progress: 0, name: 'Reactor' },
      { id: 2, x: 500, y: 100, completed: false, progress: 0, name: 'Security' },
      { id: 3, x: 100, y: 300, completed: false, progress: 0, name: 'Electrical' },
      { id: 4, x: 500, y: 300, completed: false, progress: 0, name: 'MedBay' },
    ];
    tasksRef.current = newTasks;
    setTasks(newTasks);
    setLightsOut(false);
    lightsOutRef.current = false;
    startTimeRef.current = Date.now();
    setGameState('playing');
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile('ontouchstart' in window || navigator.maxTouchPoints > 0);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const gameLoop = (time: number) => {
      const deltaTime = (time - lastTime) / 1000;
      lastTime = time;

      update(deltaTime);
      draw(ctx);

      if (gameState === 'playing') {
        frameRef.current = requestAnimationFrame(gameLoop);
      }
    };

    frameRef.current = requestAnimationFrame(gameLoop);

    // Random sabotage (lights out)
    const sabotageInterval = setInterval(() => {
      if (Math.random() < 0.3 && !lightsOutRef.current) {
        lightsOutRef.current = true;
        setLightsOut(true);
        setTimeout(() => {
          lightsOutRef.current = false;
          setLightsOut(false);
        }, 5000);
      }
    }, 8000);

    return () => {
      cancelAnimationFrame(frameRef.current);
      clearInterval(sabotageInterval);
    };
  }, [gameState]);

  const update = (dt: number) => {
    const speed = 150 * dt;
    let dx = 0;
    let dy = 0;

    // Player movement
    if (keysRef.current['w'] || keysRef.current['arrowup']) dy -= speed;
    if (keysRef.current['s'] || keysRef.current['arrowdown']) dy += speed;
    if (keysRef.current['a'] || keysRef.current['arrowleft']) dx -= speed;
    if (keysRef.current['d'] || keysRef.current['arrowright']) dx += speed;

    // Player movement (Touch Joystick)
    if (touchMoveRef.current.dx !== 0 || touchMoveRef.current.dy !== 0) {
      dx = touchMoveRef.current.dx * speed;
      dy = touchMoveRef.current.dy * speed;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      dx = (dx / length) * speed;
      dy = (dy / length) * speed;
    }

    let isDoingTask = false;

    // Check tasks
    if (keysRef.current[' '] || isTouchingUseRef.current) {
      for (let i = 0; i < tasksRef.current.length; i++) {
        const task = tasksRef.current[i];
        if (!task.completed) {
          const dist = Math.hypot(playerRef.current.x - task.x, playerRef.current.y - task.y);
          if (dist < TASK_SIZE + PLAYER_SIZE + 10) {
            isDoingTask = true;
            task.progress += 50 * dt; // 2 seconds to complete
            if (task.progress >= 100) {
              task.completed = true;
              task.progress = 100;
              setTasks([...tasksRef.current]);
              
              const currentPoints = tasksRef.current.filter(t => t.completed).length * 100;
              setScore(currentPoints);

              // Check win condition
              if (tasksRef.current.every(t => t.completed)) {
                const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
                const timeBonus = Math.max(0, 300 - timeTaken) * 2;
                const finalScore = currentPoints + 500 + timeBonus;
                setScore(finalScore);
                setGameState('won');
                setTimeout(() => onComplete(-finalScore), 2000); // Negative score so higher points is better
              }
            }
            break;
          }
        }
      }
    }

    // Only move if not doing a task
    if (!isDoingTask) {
      playerRef.current.x = Math.max(PLAYER_SIZE, Math.min(MAP_WIDTH - PLAYER_SIZE, playerRef.current.x + dx));
      playerRef.current.y = Math.max(PLAYER_SIZE, Math.min(MAP_HEIGHT - PLAYER_SIZE, playerRef.current.y + dy));
    }

    // Impostor movement (chases player)
    const impSpeed = (lightsOutRef.current ? 100 : 75) * dt; // Impostor is faster in the dark
    const impDx = playerRef.current.x - impostorRef.current.x;
    const impDy = playerRef.current.y - impostorRef.current.y;
    const impDist = Math.hypot(impDx, impDy);

    if (impDist > 0) {
      impostorRef.current.x += (impDx / impDist) * impSpeed;
      impostorRef.current.y += (impDy / impDist) * impSpeed;
    }

    // Check collision (loss)
    if (impDist < PLAYER_SIZE + IMPOSTOR_SIZE - 10) {
      livesRef.current -= 1;
      setLives(livesRef.current);
      
      if (livesRef.current <= 0) {
        const currentPoints = tasksRef.current.filter(t => t.completed).length * 100;
        setScore(currentPoints);
        setGameState('lost');
        setTimeout(() => onComplete(-currentPoints), 2000);
      } else {
        // Reset positions
        playerRef.current = { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 };
        impostorRef.current = { x: 50, y: 50 };
      }
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    // Clear canvas - Background color from reference
    ctx.fillStyle = '#4a4d5e'; 
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);

    // Draw some basic map structure (walls/rooms) based on reference
    // Engine Room Floor
    ctx.fillStyle = '#4a4d5e';
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    
    // Floor grid
    ctx.strokeStyle = '#3a3d4a';
    ctx.lineWidth = 2;
    for (let i = 0; i < MAP_WIDTH; i += 50) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, MAP_HEIGHT); ctx.stroke();
    }
    for (let i = 0; i < MAP_HEIGHT; i += 50) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(MAP_WIDTH, i); ctx.stroke();
    }

    ctx.fillStyle = '#3a3d4a';
    ctx.fillRect(0, 0, 200, MAP_HEIGHT); // Left room (Reactor/Engine)
    ctx.fillRect(450, 0, 150, MAP_HEIGHT); // Right room (Security)
    
    // Draw some floor details
    ctx.strokeStyle = '#2a2d3a';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 200, MAP_HEIGHT);
    ctx.strokeRect(450, 0, 150, MAP_HEIGHT);

    // --- Decorative Elements ---
    
    // Big Reactor Engine (Left)
    ctx.fillStyle = '#2a2d3a';
    ctx.beginPath();
    ctx.roundRect(40, 50, 120, 200, 20);
    ctx.fill();
    ctx.strokeStyle = '#1a1d2a';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Reactor glowing core
    ctx.fillStyle = '#06b6d4'; // cyan-500
    ctx.beginPath();
    ctx.roundRect(60, 70, 80, 160, 10);
    ctx.fill();
    // Core details
    ctx.fillStyle = '#cffafe';
    ctx.fillRect(70, 80, 60, 20);
    ctx.fillRect(70, 110, 60, 20);
    ctx.fillRect(70, 140, 60, 20);
    ctx.fillRect(70, 170, 60, 20);

    // Vent (Center-ish)
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(350, 50, 60, 40);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.strokeRect(350, 50, 60, 40);
    ctx.beginPath(); ctx.moveTo(360, 50); ctx.lineTo(360, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(370, 50); ctx.lineTo(370, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(380, 50); ctx.lineTo(380, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(390, 50); ctx.lineTo(390, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(400, 50); ctx.lineTo(400, 90); ctx.stroke();

    // Purple peeking from vent
    ctx.beginPath();
    ctx.arc(380, 65, 12, Math.PI, 0); // Half circle peeking out
    ctx.fillStyle = '#a855f7'; // purple-500
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Purple visor
    ctx.beginPath();
    ctx.ellipse(380, 60, 8, 4, 0, Math.PI, 0);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();
    ctx.stroke();

    // Cyan scanning keypad (Right)
    const cyanX = 430;
    const cyanY = 200;
    ctx.beginPath();
    ctx.roundRect(cyanX - 12, cyanY - 12, 24, 36, 8);
    ctx.fillStyle = '#06b6d4'; // cyan-500
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cyan backpack
    ctx.beginPath();
    ctx.roundRect(cyanX + 12, cyanY - 6, 6, 24, 4);
    ctx.fillStyle = '#0891b2';
    ctx.fill();
    ctx.stroke();
    // Cyan visor (facing left)
    ctx.beginPath();
    ctx.roundRect(cyanX - 14, cyanY - 6, 16, 12, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();
    ctx.stroke();

    // Keypad on wall
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(450, 190, 10, 20);
    ctx.fillStyle = '#22c55e'; // green light
    ctx.fillRect(452, 192, 6, 6);

    // Lime fixing wires (Bottom Left)
    const limeX = 100;
    const limeY = 320;
    ctx.beginPath();
    ctx.roundRect(limeX - 12, limeY - 12, 24, 36, 8);
    ctx.fillStyle = '#84cc16'; // lime-500
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Lime backpack
    ctx.beginPath();
    ctx.roundRect(limeX - 18, limeY - 6, 6, 24, 4);
    ctx.fillStyle = '#4d7c0f';
    ctx.fill();
    ctx.stroke();
    // Lime visor (facing right)
    ctx.beginPath();
    ctx.roundRect(limeX - 2, limeY - 6, 16, 12, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();
    ctx.stroke();
    
    // Wires panel
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(130, 310, 20, 40);
    ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(135, 315); ctx.lineTo(145, 325); ctx.stroke();
    ctx.strokeStyle = '#3b82f6'; ctx.beginPath(); ctx.moveTo(135, 325); ctx.lineTo(145, 335); ctx.stroke();
    ctx.strokeStyle = '#eab308'; ctx.beginPath(); ctx.moveTo(135, 335); ctx.lineTo(145, 345); ctx.stroke();

    // Draw tasks
    tasksRef.current.forEach(task => {
      // Draw task terminal
      ctx.fillStyle = '#2a2d3a';
      ctx.fillRect(task.x - 15, task.y - 15, 30, 30);
      ctx.strokeStyle = '#1a1d2a';
      ctx.lineWidth = 2;
      ctx.strokeRect(task.x - 15, task.y - 15, 30, 30);

      // Draw task indicator (yellow triangle)
      if (!task.completed) {
        ctx.beginPath();
        ctx.moveTo(task.x, task.y - 25);
        ctx.lineTo(task.x - 10, task.y - 40);
        ctx.lineTo(task.x + 10, task.y - 40);
        ctx.closePath();
        ctx.fillStyle = '#eab308'; // yellow-500
        ctx.fill();
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw progress bar if doing task
        if (task.progress > 0) {
          ctx.fillStyle = '#1f2937';
          ctx.fillRect(task.x - 20, task.y + 20, 40, 8);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(task.x - 20, task.y + 20, 40 * (task.progress / 100), 8);
          ctx.strokeStyle = '#000';
          ctx.strokeRect(task.x - 20, task.y + 20, 40, 8);
        }
      } else {
        // Draw completed indicator
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(task.x - 10, task.y - 10, 20, 20);
      }
    });

    // Draw player (Crewmate style)
    ctx.beginPath();
    // Body
    ctx.roundRect(playerRef.current.x - PLAYER_SIZE/2, playerRef.current.y - PLAYER_SIZE/2, PLAYER_SIZE, PLAYER_SIZE * 1.5, 8);
    ctx.fillStyle = '#10b981'; // green-500
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Backpack
    ctx.beginPath();
    ctx.roundRect(playerRef.current.x - PLAYER_SIZE/2 - 6, playerRef.current.y - PLAYER_SIZE/4, 6, PLAYER_SIZE, 4);
    ctx.fillStyle = '#059669'; // darker green
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.beginPath();
    ctx.roundRect(playerRef.current.x - 2, playerRef.current.y - PLAYER_SIZE/4, PLAYER_SIZE/1.2, PLAYER_SIZE/1.5, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();
    ctx.stroke();
    
    // Visor highlight
    ctx.beginPath();
    ctx.ellipse(playerRef.current.x + 4, playerRef.current.y - 2, 4, 2, -Math.PI/8, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // Draw impostor (Red Crewmate style)
    ctx.beginPath();
    // Body
    ctx.roundRect(impostorRef.current.x - IMPOSTOR_SIZE/2, impostorRef.current.y - IMPOSTOR_SIZE/2, IMPOSTOR_SIZE, IMPOSTOR_SIZE * 1.5, 8);
    ctx.fillStyle = '#ef4444'; // red-500
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Backpack
    const impDir = playerRef.current.x > impostorRef.current.x ? -1 : 1;
    ctx.beginPath();
    ctx.roundRect(impostorRef.current.x + (impDir * (IMPOSTOR_SIZE/2)), impostorRef.current.y - IMPOSTOR_SIZE/4, 6, IMPOSTOR_SIZE, 4);
    ctx.fillStyle = '#b91c1c'; // darker red
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.beginPath();
    ctx.roundRect(impostorRef.current.x - (impDir * 2) - (impDir === 1 ? IMPOSTOR_SIZE/1.2 : 0), impostorRef.current.y - IMPOSTOR_SIZE/4, IMPOSTOR_SIZE/1.2, IMPOSTOR_SIZE/1.5, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();
    ctx.stroke();

    // Draw darkness overlay if lights are out
    if (lightsOutRef.current) {
      const gradient = ctx.createRadialGradient(
        playerRef.current.x, playerRef.current.y, 50,
        playerRef.current.x, playerRef.current.y, 150
      );
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    }
    
    // Draw UI Overlay (Task Bar)
    const completedTasks = tasksRef.current.filter(t => t.completed).length;
    const totalTasks = tasksRef.current.length;
    
    ctx.fillStyle = '#000';
    ctx.fillRect(10, 10, 250, 30);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 250, 30);
    
    if (completedTasks > 0) {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(12, 12, 246 * (completedTasks / totalTasks), 26);
    }
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('TOTAL TASKS COMPLETED', 15, 30);

    // Task List
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(10, 50, 180, 120);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Tasks:', 20, 75);
    ctx.font = '16px Arial';
    tasksRef.current.forEach((task, i) => {
      ctx.fillStyle = task.completed ? '#22c55e' : '#eab308';
      ctx.fillText(`- ${task.name}`, 20, 100 + (i * 20));
    });

    // Players Remaining
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(MAP_WIDTH - 210, 10, 200, 40);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Players Remaining: 5', MAP_WIDTH - 200, 37);
  };

  const [touchPos, setTouchPos] = useState({ x: 0, y: 0 });

  const handleJoystickMove = (dx: number, dy: number) => {
    touchMoveRef.current = { dx, dy };
    setTouchPos({ x: dx * 40, y: dy * 40 });
  };

  const handleJoystickEnd = () => {
    touchMoveRef.current = { dx: 0, dy: 0 };
    setTouchPos({ x: 0, y: 0 });
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full select-none touch-none">
      <div className="flex flex-wrap justify-between items-center w-full max-w-[600px] bg-stone-900 p-3 sm:p-4 rounded-xl border border-stone-800 gap-2">
        <div className="flex items-center gap-2 text-sm sm:text-base">
          <Check className="text-green-500 w-4 h-4 sm:w-6 sm:h-6" />
          <span className="text-white font-bold">
            Tasks: {tasks.filter(t => t.completed).length} / {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm sm:text-base">
          <span className="text-yellow-400 font-bold">
            Score: {score}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart key={i} className={`w-4 h-4 sm:w-5 sm:h-5 ${i < lives ? 'text-red-500 fill-red-500' : 'text-stone-600'}`} />
          ))}
        </div>
        {lightsOut && (
          <div className="flex items-center gap-1 sm:gap-2 text-red-500 animate-pulse w-full sm:w-auto justify-center">
            <Power className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-bold uppercase text-xs sm:text-base">Lights Sabotaged!</span>
          </div>
        )}
      </div>

      <div className="relative rounded-xl overflow-hidden border-4 border-stone-800 shadow-2xl bg-stone-900 w-full max-w-[600px] aspect-[3/2]">
        {gameState === 'start' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 p-4 sm:p-8 text-center">
            <AlertTriangle className="w-10 h-10 sm:w-16 sm:h-16 text-red-500 mb-2 sm:mb-4" />
            <h3 className="text-xl sm:text-3xl font-black text-white uppercase tracking-widest mb-1 sm:mb-2">There is an Impostor</h3>
            <p className="text-xs sm:text-base text-stone-300 mb-4 sm:mb-6 max-w-md">
              Complete all 4 tasks (yellow arrows) by standing near them and holding <kbd className="bg-stone-800 px-1 sm:px-2 py-0.5 sm:py-1 rounded text-white">SPACE</kbd> or the <kbd className="bg-stone-800 px-1 sm:px-2 py-0.5 sm:py-1 rounded text-white">USE</kbd> button. 
              Avoid the red impostor! Watch out for sabotaged lights.
            </p>
            <button 
              onClick={initGame}
              className="px-6 py-2 sm:px-8 sm:py-4 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-xl transition-all hover:scale-105 text-sm sm:text-base"
            >
              Start Game
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="absolute inset-0 bg-green-900/90 flex flex-col items-center justify-center z-20 p-4 text-center">
            <Check className="w-12 h-12 sm:w-16 sm:h-16 text-green-400 mb-2 sm:mb-4" />
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-widest mb-1 sm:mb-2">Victory!</h3>
            <p className="text-green-200 text-lg sm:text-xl">Score: {score} Points</p>
          </div>
        )}

        {gameState === 'lost' && (
          <div className="absolute inset-0 bg-red-900/90 flex flex-col items-center justify-center z-20 p-4 text-center">
            <Skull className="w-12 h-12 sm:w-16 sm:h-16 text-red-400 mb-2 sm:mb-4" />
            <h3 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-widest mb-1 sm:mb-2">Defeat</h3>
            <p className="text-red-200 text-base sm:text-xl">The Impostor got you!</p>
            <p className="text-red-200 text-sm sm:text-lg mt-1 sm:mt-2">Score: {score} Points</p>
          </div>
        )}

        <canvas 
          ref={canvasRef}
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
          className="w-full h-full block"
        />

        {/* Mobile Controls Overlay */}
        {gameState === 'playing' && isMobile && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {/* Joystick Area */}
            <div 
              className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 w-24 h-24 sm:w-28 sm:h-28 bg-white/10 rounded-full border-2 border-white/20 pointer-events-auto flex items-center justify-center touch-none"
              onTouchStart={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const handleTouch = (te: React.TouchEvent) => {
                  if (te.targetTouches.length === 0) return;
                  const touch = te.targetTouches[0];
                  const x = touch.clientX - (rect.left + rect.width / 2);
                  const y = touch.clientY - (rect.top + rect.height / 2);
                  const maxDist = rect.width / 2;
                  let dx = x / maxDist;
                  let dy = y / maxDist;
                  const dist = Math.hypot(dx, dy);
                  if (dist > 1) {
                    dx /= dist;
                    dy /= dist;
                  }
                  handleJoystickMove(dx, dy);
                };
                handleTouch(e);
              }}
              onTouchMove={(e) => {
                if (e.targetTouches.length === 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const touch = e.targetTouches[0];
                const x = touch.clientX - (rect.left + rect.width / 2);
                const y = touch.clientY - (rect.top + rect.height / 2);
                const maxDist = rect.width / 2;
                let dx = x / maxDist;
                let dy = y / maxDist;
                const dist = Math.hypot(dx, dy);
                if (dist > 1) {
                  dx /= dist;
                  dy /= dist;
                }
                handleJoystickMove(dx, dy);
              }}
              onTouchEnd={handleJoystickEnd}
              onTouchCancel={handleJoystickEnd}
            >
              <div 
                className="w-10 h-10 bg-white/40 rounded-full border-2 border-white/60 shadow-lg transition-transform duration-75"
                style={{ transform: `translate(${touchPos.x}px, ${touchPos.y}px)` }}
              />
            </div>

            {/* Use Button Area */}
            <button
              className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-16 h-16 sm:w-20 sm:h-20 bg-blue-600/40 rounded-full border-4 border-blue-400/60 pointer-events-auto flex flex-col items-center justify-center active:scale-90 active:bg-blue-500/60 transition-all touch-none"
              onTouchStart={() => { isTouchingUseRef.current = true; }}
              onTouchEnd={() => { isTouchingUseRef.current = false; }}
              onTouchCancel={() => { isTouchingUseRef.current = false; }}
            >
              <Fingerprint size={32} className="text-white mb-1" />
              <span className="text-white font-black text-[10px] uppercase">Use</span>
            </button>
          </div>
        )}
      </div>
      
      {!isMobile && (
        <div className="text-stone-500 text-sm flex gap-4">
          <span><kbd className="bg-stone-800 px-2 py-1 rounded text-stone-300">WASD</kbd> or <kbd className="bg-stone-800 px-2 py-1 rounded text-stone-300">Arrows</kbd> to move</span>
          <span><kbd className="bg-stone-800 px-2 py-1 rounded text-stone-300">SPACE</kbd> to do tasks</span>
        </div>
      )}
    </div>
  );
};
