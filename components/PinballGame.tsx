import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
    onComplete: (score: number) => void;
}

export const PinballGame: React.FC<Props> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [gameOver, setGameOver] = useState(false);
    const scoreRef = useRef(0);
    const timeRef = useRef(30);
    const isGameOverRef = useRef(false);

    // Refs for visual effects
    const particlesRef = useRef<{x: number, y: number, vx: number, vy: number, life: number, color: string}[]>([]);
    const floatingTextsRef = useRef<{x: number, y: number, text: string, life: number, color: string}[]>([]);
    const trailRef = useRef<{x: number, y: number}[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let lastTime = performance.now();

        // Physics constants
        const GRAVITY = 400; // pixels per second squared
        const BOUNCE = 0.6;
        const BALL_RADIUS = 8;
        const MAX_SPEED = 800;

        // Game state
        const ball = {
            x: 150,
            y: 50,
            vx: Math.random() * 100 - 50,
            vy: 0,
            radius: BALL_RADIUS
        };

        const bumpers = [
            { x: 80, y: 100, r: 20, points: 10, color: '#FF3366', flash: 0 },
            { x: 220, y: 100, r: 20, points: 10, color: '#FF3366', flash: 0 },
            { x: 150, y: 160, r: 25, points: 25, color: '#33FF66', flash: 0 },
            { x: 60, y: 240, r: 15, points: 50, color: '#3366FF', flash: 0 },
            { x: 240, y: 240, r: 15, points: 50, color: '#3366FF', flash: 0 },
            { x: 150, y: 280, r: 15, points: 100, color: '#FFD700', flash: 0 } // Golden bumper
        ];

        // Flippers
        let leftFlipperActive = false;
        let rightFlipperActive = false;

        const leftFlipper = { pivotX: 70, pivotY: 360, length: 70, angle: 30, maxAngle: -20, minAngle: 30 };
        const rightFlipper = { pivotX: 230, pivotY: 360, length: 70, angle: 150, maxAngle: 200, minAngle: 150 };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'ArrowLeft') leftFlipperActive = true;
            if (e.code === 'ArrowRight') rightFlipperActive = true;
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'ArrowLeft') leftFlipperActive = false;
            if (e.code === 'ArrowRight') rightFlipperActive = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        // Timer
        const timerInterval = setInterval(() => {
            if (isGameOverRef.current) return;
            timeRef.current -= 1;
            setTimeLeft(timeRef.current);
            if (timeRef.current <= 0) {
                isGameOverRef.current = true;
                setGameOver(true);
                setTimeout(() => onComplete(-scoreRef.current), 2000);
            }
        }, 1000);

        const spawnParticles = (x: number, y: number, color: string) => {
            for(let i=0; i<10; i++) {
                particlesRef.current.push({
                    x, y,
                    vx: (Math.random() - 0.5) * 300,
                    vy: (Math.random() - 0.5) * 300,
                    life: 0.5 + Math.random() * 0.5,
                    color
                });
            }
        };

        const update = (dt: number) => {
            if (isGameOverRef.current) return;

            // Update visual effects
            particlesRef.current.forEach(p => {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.life -= dt;
            });
            particlesRef.current = particlesRef.current.filter(p => p.life > 0);

            floatingTextsRef.current.forEach(ft => {
                ft.y -= 50 * dt;
                ft.life -= dt;
            });
            floatingTextsRef.current = floatingTextsRef.current.filter(ft => ft.life > 0);

            trailRef.current.push({x: ball.x, y: ball.y});
            if (trailRef.current.length > 15) trailRef.current.shift();

            // Update flipper angles
            const flipperSpeed = 800 * dt; // degrees per second
            if (leftFlipperActive) {
                leftFlipper.angle = Math.max(leftFlipper.maxAngle, leftFlipper.angle - flipperSpeed);
            } else {
                leftFlipper.angle = Math.min(leftFlipper.minAngle, leftFlipper.angle + flipperSpeed);
            }

            if (rightFlipperActive) {
                rightFlipper.angle = Math.min(rightFlipper.maxAngle, rightFlipper.angle + flipperSpeed);
            } else {
                rightFlipper.angle = Math.max(rightFlipper.minAngle, rightFlipper.angle - flipperSpeed);
            }

            // Apply gravity
            ball.vy += GRAVITY * dt;

            // Cap speed
            const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
            if (speed > MAX_SPEED) {
                ball.vx = (ball.vx / speed) * MAX_SPEED;
                ball.vy = (ball.vy / speed) * MAX_SPEED;
            }

            // Move ball
            ball.x += ball.vx * dt;
            ball.y += ball.vy * dt;

            // Wall collisions
            if (ball.x - ball.radius < 0) {
                ball.x = ball.radius;
                ball.vx *= -BOUNCE;
                ball.vy *= 0.95; // friction
            } else if (ball.x + ball.radius > canvas.width) {
                ball.x = canvas.width - ball.radius;
                ball.vx *= -BOUNCE;
                ball.vy *= 0.95; // friction
            }

            if (ball.y - ball.radius < 0) {
                ball.y = ball.radius;
                ball.vy *= -BOUNCE;
                ball.vx *= 0.95; // friction
            }

            // Bottom out
            if (ball.y > canvas.height + 20) {
                isGameOverRef.current = true;
                setGameOver(true);
                setTimeout(() => onComplete(-scoreRef.current), 2000);
            }

            // Bumper collisions
            bumpers.forEach(bumper => {
                if (bumper.flash > 0) bumper.flash -= dt * 3;
                
                const dx = ball.x - bumper.x;
                const dy = ball.y - bumper.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < ball.radius + bumper.r) {
                    // Collision
                    const nx = dx / dist;
                    const ny = dy / dist;
                    
                    // Move ball out of bumper
                    const overlap = (ball.radius + bumper.r) - dist;
                    ball.x += nx * overlap;
                    ball.y += ny * overlap;
                    
                    // Reflect velocity
                    const dot = ball.vx * nx + ball.vy * ny;
                    ball.vx = (ball.vx - 2 * dot * nx) * 1.3; // Bouncy
                    ball.vy = (ball.vy - 2 * dot * ny) * 1.3;
                    
                    // Score & Effects
                    scoreRef.current += bumper.points;
                    setScore(scoreRef.current);
                    bumper.flash = 1;
                    
                    spawnParticles(bumper.x, bumper.y, bumper.color);
                    floatingTextsRef.current.push({
                        x: bumper.x,
                        y: bumper.y - bumper.r - 10,
                        text: `+${bumper.points}`,
                        life: 1.0,
                        color: bumper.color
                    });
                }
            });

            const distToSegment = (p: {x: number, y: number}, v: {x: number, y: number}, w: {x: number, y: number}) => {
                const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
                if (l2 === 0) return { dist: Math.hypot(p.x - v.x, p.y - v.y), closest: v, t: 0 };
                let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
                t = Math.max(0, Math.min(1, t));
                const closest = { x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y) };
                return { dist: Math.hypot(p.x - closest.x, p.y - closest.y), closest, t };
            };

            // Flipper collisions
            const checkFlipper = (flipper: typeof leftFlipper, isLeft: boolean) => {
                const rad = flipper.angle * Math.PI / 180;
                const endX = flipper.pivotX + Math.cos(rad) * flipper.length;
                const endY = flipper.pivotY + Math.sin(rad) * flipper.length;

                const pivot = { x: flipper.pivotX, y: flipper.pivotY };
                const end = { x: endX, y: endY };
                const { dist, closest, t } = distToSegment(ball, pivot, end);

                const flipperRadius = 6;

                if (dist < ball.radius + flipperRadius) {
                    let nx = ball.x - closest.x;
                    let ny = ball.y - closest.y;
                    const len = Math.hypot(nx, ny);
                    if (len === 0) {
                        nx = 0; ny = -1;
                    } else {
                        nx /= len; ny /= len;
                    }

                    const overlap = (ball.radius + flipperRadius) - dist;
                    ball.x += nx * overlap;
                    ball.y += ny * overlap;

                    const isActive = isLeft ? leftFlipperActive : rightFlipperActive;
                    let angularVelDeg = 0;
                    if (isLeft) {
                        if (isActive && flipper.angle > flipper.maxAngle) angularVelDeg = -800;
                        else if (!isActive && flipper.angle < flipper.minAngle) angularVelDeg = 800;
                    } else {
                        if (isActive && flipper.angle < flipper.maxAngle) angularVelDeg = 800;
                        else if (!isActive && flipper.angle > flipper.minAngle) angularVelDeg = -800;
                    }
                    const angularVelRad = angularVelDeg * Math.PI / 180;

                    const rx = closest.x - pivot.x;
                    const ry = closest.y - pivot.y;
                    const flipperVx = -angularVelRad * ry;
                    const flipperVy = angularVelRad * rx;

                    const relVx = ball.vx - flipperVx;
                    const relVy = ball.vy - flipperVy;

                    const velAlongNormal = relVx * nx + relVy * ny;

                    if (velAlongNormal > 0) return;

                    const e = 0.5; // Bounciness
                    let j = -(1 + e) * velAlongNormal;
                    
                    ball.vx += j * nx;
                    ball.vy += j * ny;

                    const tx = -ny;
                    const ty = nx;
                    const velAlongTangent = relVx * tx + relVy * ty;
                    const friction = 0.2;
                    ball.vx -= velAlongTangent * friction * tx;
                    ball.vy -= velAlongTangent * friction * ty;

                    if (isActive && Math.abs(angularVelDeg) > 0) {
                        spawnParticles(closest.x, closest.y, '#00FFFF');
                    }
                }
            };

            checkFlipper(leftFlipper, true);
            checkFlipper(rightFlipper, false);
        };

        const draw = () => {
            // Clear with dark background
            ctx.fillStyle = '#0a0a0c';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw Grid Pattern
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
            ctx.lineWidth = 1;
            for(let i=0; i<canvas.width; i+=20) {
                ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
            }
            for(let i=0; i<canvas.height; i+=20) {
                ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
            }

            // Draw Big Brother Eye Background
            ctx.save();
            ctx.globalAlpha = 0.05;
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(canvas.width/2, canvas.height/2 - 20, 100, 50, 0, 0, Math.PI*2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(canvas.width/2, canvas.height/2 - 20, 25, 0, Math.PI*2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(canvas.width/2, canvas.height/2 - 20, 10, 0, Math.PI*2);
            ctx.fillStyle = '#00FFFF';
            ctx.fill();
            ctx.restore();

            // Draw trail
            if (trailRef.current.length > 1) {
                ctx.beginPath();
                ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
                for(let i=1; i<trailRef.current.length; i++) {
                    ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
                }
                ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
                ctx.lineWidth = ball.radius * 1.5;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.stroke();
            }

            // Draw bumpers
            bumpers.forEach(bumper => {
                const grad = ctx.createRadialGradient(bumper.x, bumper.y, 0, bumper.x, bumper.y, bumper.r);
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.4, bumper.color);
                grad.addColorStop(1, '#000000');

                ctx.beginPath();
                ctx.arc(bumper.x, bumper.y, bumper.r + (bumper.flash > 0 ? 4 : 0), 0, Math.PI * 2);
                ctx.fillStyle = grad;
                ctx.fill();
                
                if (bumper.flash > 0) {
                    ctx.shadowColor = bumper.color;
                    ctx.shadowBlur = 20;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 3;
                    ctx.stroke();
                    ctx.shadowBlur = 0;
                } else {
                    ctx.strokeStyle = bumper.color;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
                
                // Points text
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px "Inter", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(bumper.points.toString(), bumper.x, bumper.y);
            });

            // Draw flippers
            const drawFlipper = (flipper: typeof leftFlipper) => {
                ctx.save();
                ctx.translate(flipper.pivotX, flipper.pivotY);
                ctx.rotate(flipper.angle * Math.PI / 180);
                
                ctx.beginPath();
                ctx.roundRect(0, -6, flipper.length, 12, 6);
                
                const grad = ctx.createLinearGradient(0, -6, 0, 6);
                grad.addColorStop(0, '#ff4d4d');
                grad.addColorStop(0.5, '#c0392b');
                grad.addColorStop(1, '#ff4d4d');
                
                ctx.fillStyle = grad;
                ctx.fill();
                
                ctx.shadowColor = '#FF3366';
                ctx.shadowBlur = 10;
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.shadowBlur = 0;
                
                ctx.restore();
            };

            drawFlipper(leftFlipper);
            drawFlipper(rightFlipper);

            // Draw particles
            particlesRef.current.forEach(p => {
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2 + p.life * 2, 0, Math.PI*2);
                ctx.fill();
            });
            ctx.globalAlpha = 1.0;

            // Draw floating texts
            floatingTextsRef.current.forEach(ft => {
                ctx.globalAlpha = ft.life;
                ctx.fillStyle = ft.color;
                ctx.font = 'bold 16px "Inter", sans-serif';
                ctx.textAlign = 'center';
                ctx.shadowColor = '#000';
                ctx.shadowBlur = 4;
                ctx.fillText(ft.text, ft.x, ft.y);
                ctx.shadowBlur = 0;
            });
            ctx.globalAlpha = 1.0;

            // Draw ball
            const ballGrad = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, ball.radius);
            ballGrad.addColorStop(0, '#ffffff');
            ballGrad.addColorStop(0.4, '#00FFFF');
            ballGrad.addColorStop(1, '#005555');

            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
            ctx.fillStyle = ballGrad;
            ctx.fill();
            
            ctx.shadowColor = '#00FFFF';
            ctx.shadowBlur = 15;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.shadowBlur = 0;
        };

        const loop = (time: number) => {
            const dt = Math.min((time - lastTime) / 1000, 0.1);
            lastTime = time;

            update(dt);
            draw();

            animationId = requestAnimationFrame(loop);
        };

        animationId = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(animationId);
            clearInterval(timerInterval);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [onComplete]);

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-stone-950 p-6 rounded-xl border-2 border-stone-800 text-center relative overflow-hidden shadow-2xl"
        >
            <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-purple-900/10 pointer-events-none" />
            
            <h5 className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-black mb-2 uppercase tracking-widest text-xl drop-shadow-sm">
                BB Pinball
            </h5>
            <p className="text-stone-400 text-xs mb-4 max-w-[280px] mx-auto">
                Use <span className="text-white font-bold">LEFT</span> and <span className="text-white font-bold">RIGHT</span> arrows to control flippers. Keep the ball alive!
            </p>
            
            <div className="flex justify-between items-center mb-4 px-4 max-w-[300px] mx-auto bg-black/50 p-2 rounded-lg border border-stone-800">
                <div className="flex flex-col items-start">
                    <span className="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Score</span>
                    <motion.div 
                        key={score}
                        initial={{ scale: 1.2, color: '#FFFFFF' }}
                        animate={{ scale: 1, color: '#00FFFF' }}
                        className="font-black text-2xl"
                    >
                        {score}
                    </motion.div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Time</span>
                    <div className={`font-black text-2xl ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-stone-300'}`}>
                        {timeLeft}s
                    </div>
                </div>
            </div>

            <div className="relative inline-block">
                <canvas 
                    ref={canvasRef}
                    width={300}
                    height={400}
                    className="bg-black rounded-xl border-4 border-stone-800 shadow-[0_0_30px_rgba(0,255,255,0.1)]"
                    style={{ touchAction: 'none' }}
                />
                
                {/* Mobile Controls Overlay */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-between px-4 md:hidden pointer-events-none">
                    <motion.div 
                        whileTap={{ scale: 0.9, backgroundColor: 'rgba(255,255,255,0.3)' }}
                        className="w-16 h-16 rounded-full border-2 border-white/20 bg-white/10 flex items-center justify-center text-white/80 font-bold text-xl pointer-events-auto backdrop-blur-sm shadow-lg"
                        onTouchStart={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' }))}}
                        onTouchEnd={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft' }))}}
                    >
                        L
                    </motion.div>
                    <motion.div 
                        whileTap={{ scale: 0.9, backgroundColor: 'rgba(255,255,255,0.3)' }}
                        className="w-16 h-16 rounded-full border-2 border-white/20 bg-white/10 flex items-center justify-center text-white/80 font-bold text-xl pointer-events-auto backdrop-blur-sm shadow-lg"
                        onTouchStart={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }))}}
                        onTouchEnd={(e) => { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }))}}
                    >
                        R
                    </motion.div>
                </div>
            </div>

            <AnimatePresence>
                {gameOver && (
                    <motion.div 
                        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                        animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center z-10 rounded-xl"
                    >
                        <motion.div 
                            initial={{ scale: 0.5, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="text-center bg-stone-900 border-2 border-cyan-500/50 p-6 rounded-2xl shadow-[0_0_40px_rgba(0,255,255,0.2)]"
                        >
                            <h3 className="text-3xl font-black text-white uppercase tracking-widest mb-2 drop-shadow-md">
                                {timeLeft <= 0 ? "Time's Up!" : "Game Over!"}
                            </h3>
                            <p className="text-2xl text-cyan-400 font-black mb-4">
                                Score: {score}
                            </p>
                            <div className="text-stone-400 text-sm animate-pulse">
                                Returning to arena...
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

