import React, { useState } from 'react';
import { Play, Target, BookOpen, Trophy, Home, Settings } from 'lucide-react';
import GameHub from './components/GameHub';
import UnitCircleGame from './components/games/UnitCircleGame';
import AngleShooter from './components/games/AngleShooter';
import EquationBuilder from './components/games/EquationBuilder';
import TriangleBuilder from './components/games/TriangleBuilder';
import FinalQuiz from './components/games/FinalQuiz';
import './styles/w3-animations.css';

type GameType = 'hub' | 'unit-circle' | 'angle-shooter' | 'equation-builder' | 'triangle-builder' | 'final-quiz';

function App() {
  const [currentGame, setCurrentGame] = useState<GameType>('hub');
  const [gameProgress, setGameProgress] = useState({
    'unit-circle': 0,
    'angle-shooter': 0,
    'equation-builder': 0,
    'triangle-builder': 0,
    'final-quiz': 0
  });

  const updateProgress = (game: string, progress: number) => {
    setGameProgress(prev => ({
      ...prev,
      [game]: Math.max(prev[game as keyof typeof prev] || 0, progress)
    }));
  };

  const renderGame = () => {
    switch (currentGame) {
      case 'unit-circle':
        return <UnitCircleGame onBack={() => setCurrentGame('hub')} onProgress={(p) => updateProgress('unit-circle', p)} />;
      case 'angle-shooter':
        return <AngleShooter onBack={() => setCurrentGame('hub')} onProgress={(p) => updateProgress('angle-shooter', p)} />;
      case 'equation-builder':
        return <EquationBuilder onBack={() => setCurrentGame('hub')} onProgress={(p) => updateProgress('equation-builder', p)} />;
      case 'triangle-builder':
        return <TriangleBuilder onBack={() => setCurrentGame('hub')} onProgress={(p) => updateProgress('triangle-builder', p)} />;
      case 'final-quiz':
        return <FinalQuiz onBack={() => setCurrentGame('hub')} onProgress={(p) => updateProgress('final-quiz', p)} />;
      default:
        return <GameHub onGameSelect={setCurrentGame} progress={gameProgress} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="relative z-10">
        {renderGame()}
      </div>
    </div>
  );
}

export default App;