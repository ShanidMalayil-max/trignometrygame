import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Target, Zap, RotateCcw, Trophy } from 'lucide-react';

interface AngleShooterProps {
  onBack: () => void;
  onProgress: (progress: number) => void;
}

const AngleShooter: React.FC<AngleShooterProps> = ({ onBack, onProgress }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(45);
  const [power, setPower] = useState(50);
  const [target, setTarget] = useState({ x: 0.8, y: 0.4 });
  const [score, setScore] = useState(0);
  const [shots, setShots] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [gameLevel, setGameLevel] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const animationRef = useRef<number>();

  const maxShots = 5;
  const totalLevels = 5;

  useEffect(() => {
    drawGame();
  }, [angle, power, target, isAnimating]);

  useEffect(() => {
    generateNewTarget();
  }, [gameLevel]);

  const drawGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e40af');
    gradient.addColorStop(1, '#3b82f6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw ground
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, canvas.height - 50, canvas.width, 50);

    // Draw cannon
    const cannonX = 50;
    const cannonY = canvas.height - 50;
    
    ctx.fillStyle = '#374151';
    ctx.fillRect(cannonX - 20, cannonY - 20, 40, 40);
    
    // Draw cannon barrel
    const barrelLength = 40;
    const radians = (angle * Math.PI) / 180;
    const barrelEndX = cannonX + Math.cos(radians) * barrelLength;
    const barrelEndY = cannonY - Math.sin(radians) * barrelLength;
    
    ctx.strokeStyle = '#4B5563';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cannonX, cannonY);
    ctx.lineTo(barrelEndX, barrelEndY);
    ctx.stroke();

    // Draw target
    const targetX = target.x * (canvas.width - 100) + 50;
    const targetY = canvas.height - 50 - (target.y * (canvas.height - 100));
    
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(targetX, targetY, 20, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(targetX, targetY, 20, 0, 2 * Math.PI);
    ctx.arc(targetX, targetY, 10, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw crosshair
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(targetX - 25, targetY);
    ctx.lineTo(targetX + 25, targetY);
    ctx.moveTo(targetX, targetY - 25);
    ctx.lineTo(targetX, targetY + 25);
    ctx.stroke();

    // Draw trajectory preview
    if (!isAnimating) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      
      const velocityX = Math.cos(radians) * power * 0.1;
      const velocityY = Math.sin(radians) * power * 0.1;
      
      for (let t = 0; t < 100; t += 2) {
        const x = cannonX + velocityX * t;
        const y = cannonY - (velocityY * t - 0.5 * 0.1 * t * t);
        
        if (y > canvas.height - 50) break;
        
        if (t === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw UI elements
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText(`Level: ${gameLevel}`, 10, 30);
    ctx.fillText(`Score: ${score}`, 10, 50);
    ctx.fillText(`Shots: ${shots}/${maxShots}`, 10, 70);
    ctx.fillText(`Target: (${target.x.toFixed(2)}, ${target.y.toFixed(2)})`, 10, 90);
  };

  const shoot = () => {
    if (shots >= maxShots || isAnimating) return;
    
    setIsAnimating(true);
    setShots(prev => prev + 1);
    
    // Simulate projectile
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const cannonX = 50;
    const cannonY = canvas.height - 50;
    const radians = (angle * Math.PI) / 180;
    const velocityX = Math.cos(radians) * power * 0.1;
    const velocityY = Math.sin(radians) * power * 0.1;
    
    let t = 0;
    const animate = () => {
      const x = cannonX + velocityX * t;
      const y = cannonY - (velocityY * t - 0.5 * 0.1 * t * t);
      
      if (y > canvas.height - 50 || x > canvas.width) {
        setIsAnimating(false);
        checkGameEnd();
        return;
      }
      
      // Check hit
      const targetX = target.x * (canvas.width - 100) + 50;
      const targetY = canvas.height - 50 - (target.y * (canvas.height - 100));
      const distance = Math.sqrt((x - targetX) ** 2 + (y - targetY) ** 2);
      
      if (distance < 25) {
        setScore(prev => prev + 100);
        setIsAnimating(false);
        setTimeout(() => {
          nextLevel();
        }, 500);
        return;
      }
      
      drawGame();
      
      // Draw projectile
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fill();
      
      t += 0.5;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
  };

  const checkGameEnd = () => {
    if (shots >= maxShots) {
      if (gameLevel < totalLevels) {
        // Game over for this level
        setTimeout(() => {
          alert('Level failed! Try again.');
          resetLevel();
        }, 500);
      } else {
        // Game complete
        onProgress(100);
      }
    }
  };

  const nextLevel = () => {
    if (gameLevel < totalLevels) {
      setGameLevel(prev => prev + 1);
      setShots(0);
      generateNewTarget();
      onProgress((gameLevel / totalLevels) * 100);
    } else {
      onProgress(100);
      alert('Congratulations! You completed all levels!');
    }
  };

  const resetLevel = () => {
    setShots(0);
    setScore(0);
    generateNewTarget();
  };

  const generateNewTarget = () => {
    const newTarget = {
      x: Math.random() * 0.6 + 0.3,
      y: Math.random() * 0.4 + 0.2
    };
    setTarget(newTarget);
  };

  const getHint = () => {
    const targetX = target.x * (canvasRef.current?.width || 600 - 100) + 50;
    const targetY = (canvasRef.current?.height || 400) - 50 - (target.y * ((canvasRef.current?.height || 400) - 100));
    const cannonX = 50;
    const cannonY = (canvasRef.current?.height || 400) - 50;
    
    const deltaX = targetX - cannonX;
    const deltaY = cannonY - targetY;
    
    const optimalAngle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
    const optimalPower = Math.sqrt(deltaX ** 2 + deltaY ** 2) * 0.8;
    
    setShowHint(true);
    setTimeout(() => setShowHint(false), 3000);
    
    return { angle: optimalAngle, power: Math.min(optimalPower, 100) };
  };

  const hint = showHint ? getHint() : null;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-white hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Hub</span>
          </button>
          
          <h1 className="text-3xl font-bold text-white">Angle Shooter</h1>
          
          <div className="flex items-center space-x-4">
            <div className="text-white">
              <Trophy className="w-5 h-5 inline mr-1" />
              Level {gameLevel}/{totalLevels}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game Canvas */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
              <canvas
                ref={canvasRef}
                width={600}
                height={400}
                className="w-full h-auto bg-blue-900 rounded-lg"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Game Stats */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">Game Stats</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">Score</span>
                  <span className="text-white font-bold">{score}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Shots</span>
                  <span className="text-white font-bold">{shots}/{maxShots}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Level</span>
                  <span className="text-white font-bold">{gameLevel}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Cannon Controls</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Angle: {angle}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={angle}
                    onChange={(e) => setAngle(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Power: {power}%
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={power}
                    onChange={(e) => setPower(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <button
                  onClick={shoot}
                  disabled={isAnimating || shots >= maxShots}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>FIRE!</span>
                </button>
              </div>
            </div>

            {/* Hint System */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Help</h3>
              
              <button
                onClick={() => getHint()}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors mb-4"
              >
                Get Hint
              </button>
              
              {showHint && hint && (
                <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3">
                  <p className="text-yellow-200 text-sm">
                    Try: Angle ≈ {hint.angle.toFixed(1)}°, Power ≈ {hint.power.toFixed(1)}%
                  </p>
                </div>
              )}
              
              <div className="text-sm text-gray-400 space-y-2">
                <p>• Adjust angle and power to hit the target</p>
                <p>• Red circle shows target position</p>
                <p>• Yellow line shows trajectory preview</p>
                <p>• Complete all levels to finish!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AngleShooter;