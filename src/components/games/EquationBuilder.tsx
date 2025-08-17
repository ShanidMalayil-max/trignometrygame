import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Lightbulb } from 'lucide-react';

interface EquationBuilderProps {
  onBack: () => void;
  onProgress: (progress: number) => void;
}

interface Piece {
  id: string;
  content: string;
  type: 'term' | 'operator' | 'constant';
  correctSlot?: number;
}

const EquationBuilder: React.FC<EquationBuilderProps> = ({ onBack, onProgress }) => {
  const [currentPuzzle, setCurrentPuzzle] = useState(0);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [slots, setSlots] = useState<(Piece | null)[]>([]);
  const [draggedPiece, setDraggedPiece] = useState<Piece | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const puzzles = [
    {
      title: "Pythagorean Identity",
      equation: "sin²θ + cos²θ = 1",
      pieces: [
        { id: '1', content: 'sin²θ', type: 'term' as const, correctSlot: 0 },
        { id: '2', content: '+', type: 'operator' as const, correctSlot: 1 },
        { id: '3', content: 'cos²θ', type: 'term' as const, correctSlot: 2 },
        { id: '4', content: '=', type: 'operator' as const, correctSlot: 3 },
        { id: '5', content: '1', type: 'constant' as const, correctSlot: 4 }
      ],
      slots: 5,
      hint: "The sum of the squares of sine and cosine equals 1"
    },
    {
      title: "Tangent Identity",
      equation: "tan θ = sin θ / cos θ",
      pieces: [
        { id: '1', content: 'tan θ', type: 'term' as const, correctSlot: 0 },
        { id: '2', content: '=', type: 'operator' as const, correctSlot: 1 },
        { id: '3', content: 'sin θ', type: 'term' as const, correctSlot: 2 },
        { id: '4', content: '/', type: 'operator' as const, correctSlot: 3 },
        { id: '5', content: 'cos θ', type: 'term' as const, correctSlot: 4 }
      ],
      slots: 5,
      hint: "Tangent is the ratio of sine to cosine"
    },
    {
      title: "Double Angle Formula",
      equation: "sin(2θ) = 2sin θ cos θ",
      pieces: [
        { id: '1', content: 'sin(2θ)', type: 'term' as const, correctSlot: 0 },
        { id: '2', content: '=', type: 'operator' as const, correctSlot: 1 },
        { id: '3', content: '2', type: 'constant' as const, correctSlot: 2 },
        { id: '4', content: 'sin θ', type: 'term' as const, correctSlot: 3 },
        { id: '5', content: 'cos θ', type: 'term' as const, correctSlot: 4 }
      ],
      slots: 5,
      hint: "Double angle sine equals twice the product of sine and cosine"
    },
    {
      title: "Cosine Double Angle",
      equation: "cos(2θ) = cos²θ - sin²θ",
      pieces: [
        { id: '1', content: 'cos(2θ)', type: 'term' as const, correctSlot: 0 },
        { id: '2', content: '=', type: 'operator' as const, correctSlot: 1 },
        { id: '3', content: 'cos²θ', type: 'term' as const, correctSlot: 2 },
        { id: '4', content: '-', type: 'operator' as const, correctSlot: 3 },
        { id: '5', content: 'sin²θ', type: 'term' as const, correctSlot: 4 }
      ],
      slots: 5,
      hint: "Double angle cosine is the difference of cosine squared and sine squared"
    },
    {
      title: "Reciprocal Identity",
      equation: "csc θ = 1 / sin θ",
      pieces: [
        { id: '1', content: 'csc θ', type: 'term' as const, correctSlot: 0 },
        { id: '2', content: '=', type: 'operator' as const, correctSlot: 1 },
        { id: '3', content: '1', type: 'constant' as const, correctSlot: 2 },
        { id: '4', content: '/', type: 'operator' as const, correctSlot: 3 },
        { id: '5', content: 'sin θ', type: 'term' as const, correctSlot: 4 }
      ],
      slots: 5,
      hint: "Cosecant is the reciprocal of sine"
    }
  ];

  useEffect(() => {
    initializePuzzle();
  }, [currentPuzzle]);

  useEffect(() => {
    checkCorrectness();
  }, [slots]);

  const initializePuzzle = () => {
    const puzzle = puzzles[currentPuzzle];
    const shuffledPieces = [...puzzle.pieces].sort(() => Math.random() - 0.5);
    setPieces(shuffledPieces);
    setSlots(new Array(puzzle.slots).fill(null));
    setIsCorrect(false);
    setShowHint(false);
  };

  const checkCorrectness = () => {
    const puzzle = puzzles[currentPuzzle];
    const correct = slots.every((slot, index) => {
      if (!slot) return false;
      return slot.correctSlot === index;
    });
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 100);
      setTimeout(() => {
        if (currentPuzzle < puzzles.length - 1) {
          setCurrentPuzzle(prev => prev + 1);
          onProgress(((currentPuzzle + 1) / puzzles.length) * 100);
        } else {
          onProgress(100);
          alert('Congratulations! You completed all equation puzzles!');
        }
      }, 1500);
    }
  };

  const handleDragStart = (piece: Piece) => {
    setDraggedPiece(piece);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault();
    if (!draggedPiece) return;

    // Remove piece from current slot if it exists
    const newSlots = [...slots];
    const existingSlotIndex = newSlots.findIndex(slot => slot?.id === draggedPiece.id);
    if (existingSlotIndex !== -1) {
      newSlots[existingSlotIndex] = null;
    }

    // Add piece to new slot
    newSlots[slotIndex] = draggedPiece;
    setSlots(newSlots);
    setDraggedPiece(null);
  };

  const handlePieceClick = (piece: Piece) => {
    // Find first empty slot
    const emptySlotIndex = slots.findIndex(slot => slot === null);
    if (emptySlotIndex !== -1) {
      const newSlots = [...slots];
      newSlots[emptySlotIndex] = piece;
      setSlots(newSlots);
    }
  };

  const handleSlotClick = (slotIndex: number) => {
    if (slots[slotIndex]) {
      // Remove piece from slot
      const newSlots = [...slots];
      newSlots[slotIndex] = null;
      setSlots(newSlots);
    }
  };

  const resetPuzzle = () => {
    initializePuzzle();
  };

  const getSlotColor = (index: number) => {
    const slot = slots[index];
    if (!slot) return 'border-gray-600 bg-gray-800';
    
    if (isCorrect) return 'border-green-500 bg-green-500/20';
    
    const isCorrectPosition = slot.correctSlot === index;
    return isCorrectPosition ? 'border-green-500 bg-green-500/20' : 'border-red-500 bg-red-500/20';
  };

  const getPieceColor = (piece: Piece) => {
    switch (piece.type) {
      case 'term':
        return 'bg-blue-500 hover:bg-blue-600';
      case 'operator':
        return 'bg-purple-500 hover:bg-purple-600';
      case 'constant':
        return 'bg-orange-500 hover:bg-orange-600';
      default:
        return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  const availablePieces = pieces.filter(piece => !slots.some(slot => slot?.id === piece.id));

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
          
          <h1 className="text-3xl font-bold text-white">Equation Builder</h1>
          
          <div className="flex items-center space-x-4">
            <div className="text-white">
              Score: {score}
            </div>
            <div className="text-white">
              Puzzle {currentPuzzle + 1}/{puzzles.length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Current Puzzle */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">
                  {puzzles[currentPuzzle].title}
                </h2>
                {isCorrect && (
                  <CheckCircle className="w-8 h-8 text-green-500" />
                )}
              </div>
              
              <div className="text-center mb-8">
                <div className="text-gray-300 mb-2">Build this equation:</div>
                <div className="text-xl font-mono text-cyan-400">
                  {puzzles[currentPuzzle].equation}
                </div>
              </div>

              {/* Equation Slots */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-8 min-h-[80px]">
                {slots.map((slot, index) => (
                  <div
                    key={index}
                    className={`w-24 h-16 border-2 rounded-lg flex items-center justify-center cursor-pointer transition-all ${getSlotColor(index)}`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    onClick={() => handleSlotClick(index)}
                  >
                    {slot && (
                      <span className="text-white font-mono text-sm text-center">
                        {slot.content}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Available Pieces */}
              <div className="border-t border-gray-600 pt-6">
                <h3 className="text-white text-lg mb-4">Available Pieces:</h3>
                <div className="flex flex-wrap gap-2">
                  {availablePieces.map((piece) => (
                    <div
                      key={piece.id}
                      className={`px-4 py-2 rounded-lg text-white font-mono text-sm cursor-pointer transition-all ${getPieceColor(piece)}`}
                      draggable
                      onDragStart={() => handleDragStart(piece)}
                      onClick={() => handlePieceClick(piece)}
                    >
                      {piece.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Success Message */}
            {isCorrect && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <h3 className="text-green-400 text-xl font-bold">Excellent!</h3>
                <p className="text-green-300">You've solved the equation correctly!</p>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Progress */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold text-white mb-4">Progress</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-300">Current Puzzle</span>
                  <span className="text-white font-bold">{currentPuzzle + 1}/{puzzles.length}</span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${((currentPuzzle + (isCorrect ? 1 : 0)) / puzzles.length) * 100}%` }}
                  ></div>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-300">Score</span>
                  <span className="text-white font-bold">{score}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">Controls</h3>
              
              <div className="space-y-3">
                <button
                  onClick={resetPuzzle}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Puzzle</span>
                </button>
                
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Show Hint</span>
                </button>
              </div>
            </div>

            {/* Hint */}
            {showHint && (
              <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4">
                <h3 className="text-yellow-400 font-bold mb-2">Hint:</h3>
                <p className="text-yellow-300 text-sm">
                  {puzzles[currentPuzzle].hint}
                </p>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-bold text-white mb-4">How to Play</h3>
              
              <div className="text-sm text-gray-300 space-y-2">
                <p>• Drag pieces to the equation slots</p>
                <p>• Or click pieces to place them in order</p>
                <p>• Click filled slots to remove pieces</p>
                <p>• Build the correct trigonometric identity</p>
                <p>• Complete all puzzles to finish!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquationBuilder;