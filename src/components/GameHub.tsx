import React from 'react';
import { Play, Target, BookOpen, Trophy, Zap, Brain, Calculator, Compass } from 'lucide-react';

interface GameHubProps {
  onGameSelect: (game: string) => void;
  progress: Record<string, number>;
}

const GameHub: React.FC<GameHubProps> = ({ onGameSelect, progress }) => {
  const games = [
    {
      id: 'unit-circle',
      title: 'Unit Circle Explorer',
      description: 'Learn sin, cos, and tan through interactive visualization',
      icon: <Compass className="w-8 h-8" />,
      difficulty: 'Beginner',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'angle-shooter',
      title: 'Angle Shooter',
      description: 'Hit targets by calculating the perfect angle',
      icon: <Target className="w-8 h-8" />,
      difficulty: 'Intermediate',
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'equation-builder',
      title: 'Equation Puzzle',
      description: 'Build trigonometric identities by dragging pieces',
      icon: <Calculator className="w-8 h-8" />,
      difficulty: 'Advanced',
      color: 'from-purple-500 to-violet-500'
    },
    {
      id: 'triangle-builder',
      title: 'Triangle Constructor',
      description: 'Build triangles and see trig values in real-time',
      icon: <Brain className="w-8 h-8" />,
      difficulty: 'Intermediate',
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'final-quiz',
      title: 'Final Challenge',
      description: 'Test your knowledge with timed trigonometry challenges',
      icon: <Trophy className="w-8 h-8" />,
      difficulty: 'Expert',
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const overallProgress = Object.values(progress).reduce((sum, p) => sum + p, 0) / Object.keys(progress).length;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">
            Trigonometry
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400"> Academy</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Master trigonometry through interactive games and challenges
          </p>
          
          {/* Progress Bar */}
          <div className="mt-8 max-w-md mx-auto">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">Overall Progress</span>
              <span className="text-sm text-gray-400">{Math.round(overallProgress)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => (
            <div
              key={game.id}
              onClick={() => onGameSelect(game.id)}
              className="group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-2"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {game.icon}
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2">{game.title}</h3>
                <p className="text-gray-300 mb-4 text-sm leading-relaxed">{game.description}</p>
                
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    game.difficulty === 'Beginner' ? 'bg-green-500/20 text-green-400' :
                    game.difficulty === 'Intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                    game.difficulty === 'Advanced' ? 'bg-orange-500/20 text-orange-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {game.difficulty}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-400">{progress[game.id] || 0}%</span>
                    <div className="w-12 bg-gray-700 rounded-full h-1">
                      <div 
                        className={`bg-gradient-to-r ${game.color} h-1 rounded-full transition-all duration-500`}
                        style={{ width: `${progress[game.id] || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="text-gray-400">
            Complete all modules to unlock the final challenge!
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameHub;