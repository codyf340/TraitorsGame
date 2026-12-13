import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Play, RotateCcw, ArrowUp } from 'lucide-react';

interface Props {
  onComplete: (score: number) => void;
}

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 500;
const BALL_RADIUS = 8;
const GRAVITY = 0.3;
const FRICTION = 0.995;
const BOUNCE = 0.6;

interface Point {
  x: number;
  y: number;
}

interface Ball extends Point {
  vx: number;
  vy: number;
}

interface Peg extends Point {
  radius: number;
}

interface Hole extends Point {
  radius: number;
  points: number;
  color: string;
}

interface Wall {
  points: Point[];
  isCurve?: boolean;
}

export const BBPinballGame: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameOver'>('start');
  const [score, setScore] = useState(0);
  const [ballsRemaining, setBallsRemaining] = useState(4);
  const [launchPower, setLaunchPower] = useState(0);
  const [isLaunching, setIsLaunching] = useState(false);
  const [suckingHole, setSuckingHole] = useState<number | null>(null);
  const [scorePopup, setScorePopup] = useState<{ x: number, y: number, points: number } | null>(null);

  const ballRef = useRef<Ball | null>(null);
  const launchPowerRef = useRef(0);
  const isLaunchingRef = useRef(false);
  const ballsRemainingRef = useRef(4);
  const scoreRef = useRef(0);
  const gameStateRef = useRef<'start' | 'playing' | 'gameOver'>('start');
  const frameRef = useRef(0);
  const suckingHoleRef = useRef<number | null>(null);
  const pegsRef = useRef<Peg[]>([]);
  const holesRef = useRef<Hole[]>([]);
  const wallsRef = useRef<Wall[]>([]);

  const initGame = () => {
    // Define pegs
    const pegs: Peg[] = [];
    // Top center pegs
    pegs.push({ x: 300, y: 120, radius: 5 });
    pegs.push({ x: 280, y: 140, radius: 5 });
    pegs.push({ x: 320, y: 140, radius: 5 });
    
    // Middle clusters
    const clusterCenters = [
      { x: 220, y: 200 }, { x: 380, y: 200 },
      { x: 250, y: 250 }, { x: 350, y: 250 },
      { x: 200, y: 300 }, { x: 400, y: 300 }
    ];
    clusterCenters.forEach(c => {
      pegs.push({ x: c.x, y: c.y, radius: 5 });
      pegs.push({ x: c.x - 15, y: c.y + 15, radius: 5 });
      pegs.push({ x: c.x + 15, y: c.y + 15, radius: 5 });
      pegs.push({ x: c.x, y: c.y + 30, radius: 5 });
    });

    // Side pegs
    for (let i = 0; i < 5; i++) {
      pegs.push({ x: 170, y: 180 + i * 30, radius: 5 });
      pegs.push({ x: 430, y: 180 + i * 30, radius: 5 });
    }

    pegsRef.current = pegs;

    // Define holes
    holesRef.current = [
      { x: 220, y: 400, radius: 15, points: 100, color: '#2563eb' }, // Blue
      { x: 380, y: 400, radius: 15, points: 100, color: '#2563eb' }, // Blue
      { x: 270, y: 420, radius: 15, points: 500, color: '#dc2626' }, // Red
      { x: 330, y: 420, radius: 15, points: 500, color: '#dc2626' }, // Red
      { x: 300, y: 450, radius: 20, points: 0, color: '#000000' },   // Black (Out)
    ];

    // Define walls (simplified curves)
    const outerCircle = generateCirclePoints(300, 250, 200, -Math.PI * 0.45, Math.PI * 1.45);
    const launcherCurve = [];
    // Curve from (60, 150) to (250, 60) to lead into the playfield
    for (let t = 0; t <= 1; t += 0.05) {
      const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 60 + t * t * 250;
      const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 50 + t * t * 60;
      launcherCurve.push({ x, y });
    }

    wallsRef.current = [
      // Outer boundary
      { points: outerCircle },
      // Launcher lane
      { points: [{ x: 60, y: 500 }, { x: 60, y: 150 }] },
      { points: launcherCurve },
      { points: [{ x: 100, y: 500 }, { x: 100, y: 250 }] },
      // Funnel walls at bottom
      { points: [{ x: 100, y: 380 }, { x: 220, y: 460 }] },
      { points: [{ x: 500, y: 380 }, { x: 380, y: 460 }] },
    ];

    setBallsRemaining(4);
    ballsRemainingRef.current = 4;
    setScore(0);
    scoreRef.current = 0;
    setGameState('playing');
    gameStateRef.current = 'playing';
    resetBall();
  };

  const generateCirclePoints = (cx: number, cy: number, r: number, start: number, end: number) => {
    const points = [];
    for (let a = start; a <= end; a += 0.2) {
      points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return points;
  };

  const resetBall = () => {
    ballRef.current = { x: 80, y: 480, vx: 0, vy: 0 };
    setIsLaunching(false);
    isLaunchingRef.current = false;
    setLaunchPower(0);
    launchPowerRef.current = 0;
    setSuckingHole(null);
    suckingHoleRef.current = null;
    setScorePopup(null);
  };

  const launchBall = () => {
    if (ballRef.current && !isLaunchingRef.current) {
      const power = launchPowerRef.current;
      // Minimum power to ensure it clears the lane
      const finalPower = Math.max(20, power);
      ballRef.current.vy = -12 - (finalPower / 100) * 18;
      // Add more horizontal variance to prevent perfectly vertical paths
      ballRef.current.vx = (Math.random() - 0.5) * 2;
      setIsLaunching(true);
      isLaunchingRef.current = true;
    }
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gameLoop = () => {
      update();
      draw(ctx);
      frameRef.current = requestAnimationFrame(gameLoop);
    };

    frameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [gameState]);

  const update = () => {
    if (!ballRef.current || !isLaunchingRef.current || suckingHoleRef.current !== null) return;

    const ball = ballRef.current;
    ball.vy += GRAVITY;
    ball.vx *= FRICTION;
    ball.vy *= FRICTION;
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Collision with pegs
    pegsRef.current.forEach(peg => {
      const dx = ball.x - peg.x;
      const dy = ball.y - peg.y;
      const dist = Math.hypot(dx, dy);
      if (dist < BALL_RADIUS + peg.radius) {
        const angle = Math.atan2(dy, dx);
        // Reflect and add some speed
        const speed = Math.hypot(ball.vx, ball.vy);
        const newSpeed = Math.max(5, speed * 0.9);
        ball.vx = Math.cos(angle) * newSpeed;
        ball.vy = Math.sin(angle) * newSpeed;
        // Move ball out of peg
        ball.x = peg.x + Math.cos(angle) * (BALL_RADIUS + peg.radius);
        ball.y = peg.y + Math.sin(angle) * (BALL_RADIUS + peg.radius);
      }
    });

    // Collision with walls
    wallsRef.current.forEach(wall => {
      for (let i = 0; i < wall.points.length - 1; i++) {
        const p1 = wall.points[i];
        const p2 = wall.points[i + 1];
        // Simple point-to-line distance check
        const dist = distToSegment(ball, p1, p2);
        if (dist < BALL_RADIUS) {
          // Reflect velocity
          const nx = -(p2.y - p1.y);
          const ny = p2.x - p1.x;
          const nLen = Math.hypot(nx, ny);
          const normX = nx / nLen;
          const normY = ny / nLen;
          
          const dot = ball.vx * normX + ball.vy * normY;
          ball.vx = (ball.vx - 2 * dot * normX) * BOUNCE;
          ball.vy = (ball.vy - 2 * dot * normY) * BOUNCE;
          
          // Move ball out of wall
          ball.x += normX * (BALL_RADIUS - dist);
          ball.y += normY * (BALL_RADIUS - dist);
        }
      }
    });

    // Check holes
    if (suckingHoleRef.current === null) {
      holesRef.current.forEach((hole, index) => {
        const dx = hole.x - ball.x;
        const dy = hole.y - ball.y;
        const dist = Math.hypot(dx, dy);
        
        // Gravity well effect
        if (dist < hole.radius * 3) {
          const force = (1 - dist / (hole.radius * 3)) * 0.5;
          ball.vx += dx * force * 0.1;
          ball.vy += dy * force * 0.1;
        }

        if (dist < hole.radius) {
          setSuckingHole(index);
          suckingHoleRef.current = index;
          ball.vx = 0;
          ball.vy = 0;
          
          if (hole.points > 0) {
            setScorePopup({ x: hole.x, y: hole.y - 20, points: hole.points });
          }
          
          setTimeout(() => {
            if (hole.points > 0) {
              const newScore = scoreRef.current + hole.points;
              scoreRef.current = newScore;
              setScore(newScore);
            }
            
            if (ballsRemainingRef.current > 1) {
              const newBalls = ballsRemainingRef.current - 1;
              ballsRemainingRef.current = newBalls;
              setBallsRemaining(newBalls);
              resetBall();
            } else {
              setGameState('gameOver');
              gameStateRef.current = 'gameOver';
              onComplete(-scoreRef.current);
            }
          }, 300);
        }
      });
    }

    // Boundary checks
    if (ball.x < BALL_RADIUS || ball.x > CANVAS_WIDTH - BALL_RADIUS) ball.vx *= -1;
    if (ball.y < BALL_RADIUS) ball.vy *= -1;

    // Re-launch logic (if ball falls back down the launcher lane)
    if (ball.x < 100 && ball.y > 480 && ball.vy > 0) {
      resetBall();
      return;
    }

    if (ball.y > CANVAS_HEIGHT + 50) {
      if (ballsRemainingRef.current > 1) {
        const newBalls = ballsRemainingRef.current - 1;
        ballsRemainingRef.current = newBalls;
        setBallsRemaining(newBalls);
        resetBall();
      } else {
        setGameState('gameOver');
        gameStateRef.current = 'gameOver';
        onComplete(-scoreRef.current);
      }
    }
  };

  const distToSegment = (p: Point, v: Point, w: Point) => {
    const l2 = Math.pow(v.x - w.x, 2) + Math.pow(v.y - w.y, 2);
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Background
    ctx.fillStyle = '#0f172a'; // Dark slate
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Grid Lines
    ctx.strokeStyle = 'rgba(30, 58, 138, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Draw Hill / Bottom Area
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.quadraticCurveTo(300, 380, 600, 400);
    ctx.lineTo(600, 500);
    ctx.lineTo(0, 500);
    ctx.fill();

    // Draw Playfield Frame (Matches physics walls)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // Use the same points as outerCircle for visual consistency
    const outerPoints = generateCirclePoints(300, 250, 200, -Math.PI * 0.45, Math.PI * 1.45);
    ctx.moveTo(outerPoints[0].x, outerPoints[0].y);
    for (let i = 1; i < outerPoints.length; i++) {
      ctx.lineTo(outerPoints[i].x, outerPoints[i].y);
    }
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fill();

    // Draw Big Brother Eye in background
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(300, 250, 120, 60, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(300, 250, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(300, 250, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.restore();

    // Draw Launcher Lane
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(60, 500);
    ctx.lineTo(60, 150);
    // Visual curve
    for (let t = 0; t <= 1; t += 0.05) {
      const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 60 + t * t * 250;
      const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 50 + t * t * 60;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(100, 500);
    ctx.lineTo(100, 250);
    ctx.stroke();

    // Draw Holes
    holesRef.current.forEach(hole => {
      ctx.fillStyle = hole.color;
      ctx.beginPath();
      ctx.arc(hole.x, hole.y, hole.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      // Inner hole
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(hole.x, hole.y, hole.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Pegs
    pegsRef.current.forEach(peg => {
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.arc(peg.x, peg.y, peg.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Highlight
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(peg.x - 1, peg.y - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Walls/Bumpers
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 4;
    wallsRef.current.forEach(wall => {
      ctx.beginPath();
      ctx.moveTo(wall.points[0].x, wall.points[0].y);
      for (let i = 1; i < wall.points.length; i++) {
        ctx.lineTo(wall.points[i].x, wall.points[i].y);
      }
      ctx.stroke();
    });

    // Draw Ball
    if (ballRef.current) {
      const ball = ballRef.current;
      const isSucking = suckingHoleRef.current !== null;
      const radius = isSucking ? BALL_RADIUS * 0.5 : BALL_RADIUS;
      
      ctx.fillStyle = '#71717a';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Ball highlight
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ball.x - 2, ball.y - 2, radius * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Launcher Arrow / Plunger
    if (!isLaunching) {
      // Plunger
      ctx.fillStyle = '#444';
      const plungerY = 490 + (launchPower / 100) * 30;
      ctx.fillRect(70, plungerY, 20, 40);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.strokeRect(70, plungerY, 20, 40);

      // Arrow
      ctx.fillStyle = '#ef4444';
      const arrowY = 450 - (launchPower / 100) * 50;
      ctx.beginPath();
      ctx.moveTo(80, arrowY);
      ctx.lineTo(70, arrowY + 20);
      ctx.lineTo(90, arrowY + 20);
      ctx.fill();
      ctx.fillRect(75, arrowY + 20, 10, 20);
    }
  };

  const handleMouseDown = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e && 'preventDefault' in e) {
      // Prevent ghost clicks on mobile
      if (e.type === 'touchstart') e.preventDefault();
    }

    if (gameStateRef.current === 'playing' && !isLaunchingRef.current) {
      const interval = setInterval(() => {
        setLaunchPower(prev => {
          const next = Math.min(100, prev + 5);
          launchPowerRef.current = next;
          return next;
        });
      }, 50);
      
      const handleMouseUp = () => {
        clearInterval(interval);
        launchBall();
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchend', handleMouseUp);
      };
      
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto p-4 select-none">
      <div className="flex justify-between w-full bg-stone-900 p-4 rounded-xl border border-stone-800 shadow-xl">
        <div className="flex items-center gap-3">
          <Trophy className="text-yellow-500" />
          <span className="text-white font-bold text-xl">Score: {score}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className={`w-3 h-3 rounded-full ${i < ballsRemaining ? 'bg-red-500' : 'bg-stone-700'}`}
              />
            ))}
          </div>
          <span className="text-stone-400 font-medium">Balls</span>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-8 border-stone-800 shadow-2xl bg-stone-900 aspect-[6/5] w-full">
        {gameState === 'start' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 p-8 text-center">
            <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <ArrowUp size={40} className="text-white" />
            </div>
            <h3 className="text-4xl font-black text-white uppercase tracking-widest mb-4">BB Pinball</h3>
            <p className="text-stone-300 mb-8 max-w-md text-lg">
              Hold to charge power, release to launch! Land in the colored holes for big points. Avoid the black hole at the bottom!
            </p>
            <button 
              onClick={initGame}
              className="group flex items-center gap-3 px-10 py-5 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all hover:scale-105 shadow-lg"
            >
              <Play fill="currentColor" />
              Start Challenge
            </button>
          </div>
        )}

        {gameState === 'gameOver' && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 p-8 text-center">
            <Trophy size={80} className="text-yellow-500 mb-6" />
            <h3 className="text-4xl font-black text-white uppercase tracking-widest mb-2">Challenge Over</h3>
            <p className="text-stone-400 text-2xl mb-8 font-bold">Final Score: {score}</p>
            <button 
              onClick={initGame}
              className="flex items-center gap-3 px-10 py-5 bg-stone-100 hover:bg-white text-black font-black uppercase tracking-widest rounded-2xl transition-all hover:scale-105 shadow-lg"
            >
              <RotateCcw />
              Try Again
            </button>
          </div>
        )}

        <canvas 
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onMouseDown={(e) => handleMouseDown(e)}
          onTouchStart={(e) => handleMouseDown(e)}
          className="w-full h-full block cursor-pointer touch-none"
        />

        {scorePopup && (
          <div 
            className="absolute pointer-events-none text-yellow-400 font-black text-2xl animate-bounce z-30"
            style={{ 
              left: (scorePopup.x / CANVAS_WIDTH) * 100 + '%', 
              top: (scorePopup.y / CANVAS_HEIGHT) * 100 + '%', 
              transform: 'translate(-50%, -50%)' 
            }}
          >
            +{scorePopup.points}
          </div>
        )}
      </div>

      {gameState === 'playing' && !isLaunching && (
        <div className="flex flex-col items-center gap-2">
          <div className="text-stone-500 font-black uppercase tracking-tighter text-sm animate-pulse">
            Hold to Charge Power
          </div>
          {/* Launch Button */}
          <div className="relative group">
            {/* Power Meter Ring */}
            <svg className="absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] -rotate-90 pointer-events-none">
              <circle
                cx="50%"
                cy="50%"
                r="48%"
                fill="none"
                stroke="rgba(0,0,0,0.05)"
                strokeWidth="6"
              />
              <circle
                cx="50%"
                cy="50%"
                r="48%"
                fill="none"
                stroke="#ef4444"
                strokeWidth="6"
                strokeDasharray="301.59"
                strokeDashoffset={301.59 - (launchPower / 100) * 301.59}
                className="transition-all duration-75"
              />
            </svg>
            
            <button
              onMouseDown={(e) => handleMouseDown(e)}
              onTouchStart={(e) => handleMouseDown(e)}
              className="w-24 h-24 bg-red-600 rounded-full border-4 border-red-400 flex items-center justify-center shadow-xl active:scale-90 transition-all hover:bg-red-500 z-10 relative"
            >
              <ArrowUp size={48} className="text-white" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 w-full">
        <div className="bg-blue-900/20 p-4 rounded-xl border border-blue-500/30 flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-blue-600" />
          <span className="text-blue-200 font-bold">Blue Holes: 100 pts</span>
        </div>
        <div className="bg-red-900/20 p-4 rounded-xl border border-red-500/30 flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-red-600" />
          <span className="text-red-200 font-bold">Red Holes: 500 pts</span>
        </div>
      </div>
    </div>
  );
};
