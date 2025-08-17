import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, RotateCcw, Play, Pause } from 'lucide-react';

interface UnitCircleGameProps {
  onBack: () => void;
  onProgress: (progress: number) => void;
}

const UnitCircleGame: React.FC<UnitCircleGameProps> = ({ onBack, onProgress }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showValues, setShowValues] = useState(true);
  const [currentLesson, setCurrentLesson] = useState(0);
  const animationRef = useRef<number>();

  const lessons = [
    {
      title: "The Unit Circle",
      description: "A circle with radius 1 centered at the origin",
      angle: 0
    },
    {
      title: "Sine Function",
      description: "sin(θ) = y-coordinate on the unit circle",
      angle: Math.PI / 6
    },
    {
      title: "Cosine Function", 
      description: "cos(θ) = x-coordinate on the unit circle",
      angle: Math.PI / 4
    },
    {
      title: "Common Angles",
      description: "Important angles and their values",
      angle: Math.PI / 3
    }
  ];

  useEffect(() => {
    drawUnitCircle();
  }, [angle, showValues]);

  useEffect(() => {
    if (isAnimating) {
      const animate = () => {
        setAngle(prev => (prev + 0.02) % (2 * Math.PI));
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAnimating]);

  const drawUnitCircle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 150;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    for (let i = -200; i <= 200; i += 50) {
      ctx.beginPath();
      ctx.moveTo(centerX + i, 0);
      ctx.lineTo(centerX + i, canvas.height);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, centerY + i);
      ctx.lineTo(canvas.width, centerY + i);
      ctx.stroke();
    }

    // Draw axes
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvas.width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, canvas.height);
    ctx.stroke();

    // Draw unit circle
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();

    // Calculate point on circle
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    // Draw radius line
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + x, centerY - y);
    ctx.stroke();

    // Draw point
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(centerX + x, centerY - y, 6, 0, 2 * Math.PI);
    ctx.fill();

    // Draw projection lines
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    // Vertical line for cos
    ctx.beginPath();
    ctx.moveTo(centerX + x, centerY);
    ctx.lineTo(centerX + x, centerY - y);
    ctx.stroke();
    
    // Horizontal line for sin
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - y);
    ctx.lineTo(centerX + x, centerY - y);
    ctx.stroke();
    
    ctx.setLineDash([]);

    // Draw labels
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    
    if (showValues) {
      const cosValue = Math.cos(angle).toFixed(3);
      const sinValue = Math.sin(angle).toFixed(3);
      
      ctx.fillText(`cos(θ) = ${cosValue}`, centerX + x, centerY + 25);
      ctx.fillText(`sin(θ) = ${sinValue}`, centerX - 80, centerY - y);
      ctx.fillText(`θ = ${(angle * 180 / Math.PI).toFixed(1)}°`, centerX, centerY - 180);
    }
  };

  const handleAngleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAngle = parseFloat(e.target.value) * Math.PI / 180;
    setAngle(newAngle);
  };

  const nextLesson = () => {
    if (currentLesson < lessons.length - 1) {
      const nextIndex = currentLesson + 1;
      setCurrentLesson(nextIndex);
      setAngle(lessons[nextIndex].angle);
      onProgress(((nextIndex + 1) / lessons.length) * 100);
    }
  };

  const prevLesson = () => {
    if (currentLesson > 0) {
      const prevIndex = currentLesson - 1;
      setCurrentLesson(prevIndex);
      setAngle(lessons[prevIndex].angle);
    }
  };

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
          
          <h1 className="text-3xl font-bold text-white">Unit Circle Explorer</h1>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setIsAnimating(!isAnimating)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              {isAnimating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isAnimating ? 'Pause' : 'Animate'}</span>
            </button>
            
            <button
              onClick={() => setAngle(0)}
              className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Canvas */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
              <canvas
                ref={canvasRef}
                width={600}
                height={400}
                className="w-full h-auto bg-gray-800 rounded-lg"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Lesson Progress */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">
                Lesson {currentLesson + 1}: {lessons[currentLesson].title}
              </h3>
              <p className="text-gray-300 mb-4">
                {lessons[currentLesson].description}
              </p>
              
              <div className="flex space-x-2">
                <button
                  onClick={prevLesson}
                  disabled={currentLesson === 0}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={nextLesson}
                  disabled={currentLesson === lessons.length - 1}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Next
                </button>
              </div>
            </div>

            {/* Angle Control */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Angle Control</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Angle: {(angle * 180 / Math.PI).toFixed(1)}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={angle * 180 / Math.PI}
                    onChange={handleAngleChange}
                    className="w-full"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="showValues"
                    checked={showValues}
                    onChange={(e) => setShowValues(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="showValues" className="text-sm text-gray-300">
                    Show Values
                  </label>
                </div>
              </div>
            </div>

            {/* Values Display */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Current Values</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">cos(θ)</span>
                  <span className="text-white font-mono">{Math.cos(angle).toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">sin(θ)</span>
                  <span className="text-white font-mono">{Math.sin(angle).toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">tan(θ)</span>
                  <span className="text-white font-mono">{Math.tan(angle).toFixed(3)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitCircleGame;