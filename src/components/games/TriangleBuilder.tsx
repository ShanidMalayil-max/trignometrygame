import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Square, RotateCcw, Calculator } from 'lucide-react';

interface TriangleBuilderProps {
  onBack: () => void;
  onProgress: (progress: number) => void;
}

const TriangleBuilder: React.FC<TriangleBuilderProps> = ({ onBack, onProgress }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [opposite, setOpposite] = useState(3);
  const [adjacent, setAdjacent] = useState(4);
  const [hypotenuse, setHypotenuse] = useState(5);
  const [targetValues, setTargetValues] = useState<{sin: number, cos: number, tan: number} | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);

  const challenges = [
    {
      title: "Build a 3-4-5 Triangle",
      description: "Create a right triangle with sides 3, 4, and 5",
      target: null,
      checkFn: (o: number, a: number, h: number) => o === 3 && a === 4 && h === 5
    },
    {
      title: "Sin θ = 0.6",
      description: "Create a triangle where sin θ = 0.6",
      target: { sin: 0.6, cos: null, tan: null },
      checkFn: (o: number, a: number, h: number) => Math.abs(o / h - 0.6) < 0.05
    },
    {
      title: "Cos θ = 0.8",
      description: "Create a triangle where cos θ = 0.8",
      target: { sin: null, cos: 0.8, tan: null },
      checkFn: (o: number, a: number, h: number) => Math.abs(a / h - 0.8) < 0.05
    },
    {
      title: "Tan θ = 0.75",
      description: "Create a triangle where tan θ = 0.75",
      target: { sin: null, cos: null, tan: 0.75 },
      checkFn: (o: number, a: number, h: number) => Math.abs(o / a - 0.75) < 0.05
    },
    {
      title: "45° Triangle",
      description: "Create an isosceles right triangle (45-45-90)",
      target: { sin: 0.707, cos: 0.707, tan: 1.0 },
      checkFn: (o: number, a: number, h: number) => Math.abs(o - a) < 0.1 && Math.abs(o / a - 1.0) < 0.05
    }
  ];

  useEffect(() => {
    drawTriangle();
  }, [opposite, adjacent, hypotenuse]);

  useEffect(() => {
    checkChallenge();
  }, [opposite, adjacent, hypotenuse, currentChallenge]);

  const drawTriangle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate scale factor
    const maxSide = Math.max(opposite, adjacent, hypotenuse);
    const scale = Math.min(200 / maxSide, 150 / maxSide);

    // Calculate triangle vertices
    const startX = 100;
    const startY = canvas.height - 100;
    const endX = startX + adjacent * scale;
    const endY = startY;
    const topX = startX;
    const topY = startY - opposite * scale;

    // Draw grid
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    for (let i = 0; i <= canvas.width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Draw triangle
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.lineTo(topX, topY);
    ctx.closePath();
    ctx.stroke();

    // Fill triangle
    ctx.fillStyle = '#3B82F6';
    ctx.globalAlpha = 0.1;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Draw right angle indicator
    const rightAngleSize = 20;
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY - rightAngleSize);
    ctx.lineTo(startX + rightAngleSize, startY - rightAngleSize);
    ctx.lineTo(startX + rightAngleSize, startY);
    ctx.stroke();

    // Draw measurements
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';

    // Adjacent (base)
    ctx.fillStyle = '#F59E0B';
    ctx.fillText(`Adjacent: ${adjacent}`, (startX + endX) / 2, startY + 25);

    // Opposite (height)
    ctx.fillStyle = '#EF4444';
    ctx.fillText(`Opposite: ${opposite}`, startX - 40, (startY + topY) / 2);

    // Hypotenuse
    ctx.fillStyle = '#8B5CF6';
    ctx.fillText(`Hypotenuse: ${hypotenuse.toFixed(1)}`, (endX + topX) / 2 + 20, (endY + topY) / 2);

    // Draw angle
    const angle = Math.atan(opposite / adjacent);
    const angleRadius = 30;
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(startX, startY, angleRadius, -Math.PI / 2, -Math.PI / 2 + angle);
    ctx.stroke();

    ctx.fillStyle = '#10B981';
    ctx.fillText(`θ = ${(angle * 180 / Math.PI).toFixed(1)}°`, startX + 50, startY - 20);
  };

  const checkChallenge = () => {
    const challenge = challenges[currentChallenge];
    const correct = challenge.checkFn(opposite, adjacent, hypotenuse);
    setIsCorrect(correct);
    
    if (correct && !isCorrect) {
      setScore(prev => prev + 100);
      setTimeout(() => {
        if (currentChallenge < challenges.length - 1) {
          setCurrentChallenge(prev => prev + 1);
          onProgress(((currentChallenge + 1) / challenges.length) * 100);
        } else {
          onProgress(100);
          alert('Congratulations! You completed all triangle challenges!');
        }
      }, 1500);
    }
  };

  const updateHypotenuse = () => {
    const newHypotenuse = Math.sqrt(opposite * opposite + adjacent * adjacent);
    setHypotenuse(newHypotenuse);
  };

  const resetTriangle = () => {
    setOpposite(3);
    setAdjacent(4);
    setHypotenuse(5);
    setIsCorrect(false);
  };

  const getCurrentValues = () => {
    const sin = opposite / hypotenuse;
    const cos = adjacent / hypotenuse;
    const tan = opposite / adjacent;
    return { sin, cos, tan };
  };

  const values = getCurrentValues();
  const challenge = challenges[currentChallenge];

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
          
          <h1 className="text-3xl font-bold text-white">Triangle Constructor</h1>
          
          <div className="flex items-center space-x-4">
            <div className="text-white">
              Score: {score}
            </div>
            <div className="text-white">
              Challenge {currentChallenge + 1}/{challenges.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Canvas */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">
                  {challenge.title}
                </h2>
                {isCorrect && (
                  <div className="text-green-500 font-bold">✓ Correct!</div>
                )}
              </div>
              
              <p className="text-gray-300 mb-4">{challenge.description}</p>
              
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
            {/* Challenge Info */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">Current Challenge</h3>
              
              <div className="space-y-3">
                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="text-gray-300 text-sm mb-1">Target:</div>
                  <div className="text-white font-bold">{challenge.title}</div>
                </div>
                
                {challenge.target && (
                  <div className="space-y-2">
                    {challenge.target.sin !== null && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Target sin θ:</span>
                        <span className="text-white font-mono">{challenge.target.sin.toFixed(3)}</span>
                      </div>
                    )}
                    {challenge.target.cos !== null && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Target cos θ:</span>
                        <span className="text-white font-mono">{challenge.target.cos.toFixed(3)}</span>
                      </div>
                    )}
                    {challenge.target.tan !== null && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Target tan θ:</span>
                        <span className="text-white font-mono">{challenge.target.tan.toFixed(3)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Triangle Controls */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Triangle Sides</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-red-400 mb-2">
                    Opposite: {opposite}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.1"
                    value={opposite}
                    onChange={(e) => setOpposite(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-yellow-400 mb-2">
                    Adjacent: {adjacent}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.1"
                    value={adjacent}
                    onChange={(e) => setAdjacent(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={updateHypotenuse}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Calculate</span>
                  </button>
                  <div className="text-purple-400 text-sm">
                    H: {hypotenuse.toFixed(1)}
                  </div>
                </div>
                
                <button
                  onClick={resetTriangle}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Current Values */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Current Values</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">sin θ</span>
                  <span className="text-white font-mono">{values.sin.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">cos θ</span>
                  <span className="text-white font-mono">{values.cos.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">tan θ</span>
                  <span className="text-white font-mono">{values.tan.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Angle</span>
                  <span className="text-white font-mono">{(Math.atan(opposite / adjacent) * 180 / Math.PI).toFixed(1)}°</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">How to Play</h3>
              
              <div className="text-sm text-gray-300 space-y-2">
                <p>• Adjust the opposite and adjacent sides</p>
                <p>• Click "Calculate" to update hypotenuse</p>
                <p>• Watch the trigonometric values change</p>
                <p>• Match the target values to complete challenges</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TriangleBuilder;