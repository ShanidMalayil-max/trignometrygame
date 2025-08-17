import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Trophy, CheckCircle, XCircle } from 'lucide-react';

interface FinalQuizProps {
  onBack: () => void;
  onProgress: (progress: number) => void;
}

interface Question {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const FinalQuiz: React.FC<FinalQuizProps> = ({ onBack, onProgress }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [quizComplete, setQuizComplete] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const questions: Question[] = [
    {
      id: 1,
      question: "What is the value of sin(90°)?",
      options: ["0", "1", "1/2", "√3/2"],
      correct: 1,
      explanation: "sin(90°) = 1 because at 90°, the y-coordinate on the unit circle is 1.",
      difficulty: 'easy'
    },
    {
      id: 2,
      question: "Which identity is correct?",
      options: ["sin²θ + cos²θ = 1", "sin²θ - cos²θ = 1", "sin²θ × cos²θ = 1", "sin²θ / cos²θ = 1"],
      correct: 0,
      explanation: "The Pythagorean identity states that sin²θ + cos²θ = 1 for any angle θ.",
      difficulty: 'easy'
    },
    {
      id: 3,
      question: "What is tan(45°)?",
      options: ["0", "1/2", "1", "√3"],
      correct: 2,
      explanation: "tan(45°) = 1 because sin(45°) = cos(45°) = √2/2, so tan(45°) = sin(45°)/cos(45°) = 1.",
      difficulty: 'medium'
    },
    {
      id: 4,
      question: "If sin θ = 3/5, what is cos θ? (assuming θ is in the first quadrant)",
      options: ["4/5", "3/4", "5/4", "5/3"],
      correct: 0,
      explanation: "Using the Pythagorean identity: sin²θ + cos²θ = 1, so cos²θ = 1 - (3/5)² = 1 - 9/25 = 16/25, therefore cos θ = 4/5.",
      difficulty: 'medium'
    },
    {
      id: 5,
      question: "What is the value of sin(2θ) in terms of sin θ and cos θ?",
      options: ["2sin θ", "2cos θ", "2sin θ cos θ", "sin²θ + cos²θ"],
      correct: 2,
      explanation: "The double angle formula for sine is sin(2θ) = 2sin θ cos θ.",
      difficulty: 'hard'
    },
    {
      id: 6,
      question: "In a right triangle, if the opposite side is 8 and the hypotenuse is 10, what is sin θ?",
      options: ["0.6", "0.8", "1.25", "0.75"],
      correct: 1,
      explanation: "sin θ = opposite/hypotenuse = 8/10 = 0.8.",
      difficulty: 'medium'
    },
    {
      id: 7,
      question: "What is cos(180°)?",
      options: ["0", "1", "-1", "1/2"],
      correct: 2,
      explanation: "cos(180°) = -1 because at 180°, the x-coordinate on the unit circle is -1.",
      difficulty: 'easy'
    },
    {
      id: 8,
      question: "Which of the following is equal to csc θ?",
      options: ["sin θ", "1/sin θ", "cos θ", "1/cos θ"],
      correct: 1,
      explanation: "csc θ (cosecant) is the reciprocal of sine: csc θ = 1/sin θ.",
      difficulty: 'medium'
    },
    {
      id: 9,
      question: "What is the period of the function y = sin(x)?",
      options: ["π", "2π", "π/2", "4π"],
      correct: 1,
      explanation: "The sine function has a period of 2π, meaning sin(x + 2π) = sin(x) for all x.",
      difficulty: 'hard'
    },
    {
      id: 10,
      question: "If tan θ = 1, what is θ in degrees (0° ≤ θ < 360°)?",
      options: ["30° and 210°", "45° and 225°", "60° and 240°", "90° and 270°"],
      correct: 1,
      explanation: "tan θ = 1 when θ = 45° (first quadrant) and θ = 225° (third quadrant), where tangent is positive.",
      difficulty: 'hard'
    }
  ];

  useEffect(() => {
    if (timeLeft > 0 && !showResult && !quizComplete) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleAnswer(null);
    }
  }, [timeLeft, showResult, quizComplete]);

  const handleAnswer = (answerIndex: number | null) => {
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    
    const isCorrect = answerIndex === questions[currentQuestion].correct;
    const newAnswers = [...answers, isCorrect];
    setAnswers(newAnswers);
    
    if (isCorrect) {
      const points = getDifficultyPoints(questions[currentQuestion].difficulty);
      setScore(prev => prev + points);
    }
  };

  const getDifficultyPoints = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 10;
      case 'medium': return 20;
      case 'hard': return 30;
      default: return 10;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'hard': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimeLeft(30);
    } else {
      setQuizComplete(true);
      const finalScore = (score / (questions.length * 20)) * 100; // Average points per question is 20
      onProgress(finalScore);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setTimeLeft(30);
    setQuizComplete(false);
    setAnswers([]);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-400';
    if (percentage >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (quizComplete) {
    const percentage = (answers.filter(a => a).length / questions.length) * 100;
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 text-center">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-white mb-4">Quiz Complete!</h1>
            
            <div className="mb-6">
              <div className="text-6xl font-bold mb-2">
                <span className={getScoreColor(percentage)}>
                  {percentage.toFixed(0)}%
                </span>
              </div>
              <div className="text-gray-300">
                {answers.filter(a => a).length} out of {questions.length} correct
              </div>
              <div className="text-gray-300">
                Final Score: {score} points
              </div>
            </div>

            <div className="mb-6">
              <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
                <div 
                  className={`h-4 rounded-full ${percentage >= 80 ? 'bg-green-500' : percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <div className="text-sm text-gray-400">
                {percentage >= 80 ? 'Excellent!' : percentage >= 60 ? 'Good job!' : 'Keep practicing!'}
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={restartQuiz}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Retry Quiz
              </button>
              <button
                onClick={onBack}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors"
              >
                Back to Hub
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-white hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Hub</span>
          </button>
          
          <h1 className="text-3xl font-bold text-white">Final Challenge</h1>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-white">
              <Clock className="w-5 h-5" />
              <span className={`font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="text-white">
              Score: {score}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">Progress</span>
            <span className="text-sm text-gray-400">
              {currentQuestion + 1} of {questions.length}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-cyan-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Question */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              Question {currentQuestion + 1}
            </h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(question.difficulty)}`}>
              {question.difficulty}
            </span>
          </div>

          <div className="mb-8">
            <p className="text-xl text-gray-100 leading-relaxed">
              {question.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3 mb-8">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !showResult && handleAnswer(index)}
                disabled={showResult}
                className={`w-full p-4 rounded-lg text-left transition-all ${
                  showResult
                    ? index === question.correct
                      ? 'bg-green-500/20 border-green-500/50 text-green-400'
                      : index === selectedAnswer
                      ? 'bg-red-500/20 border-red-500/50 text-red-400'
                      : 'bg-gray-500/20 border-gray-500/50 text-gray-400'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                } border-2`}
              >
                <div className="flex items-center space-x-3">
                  <span className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                  {showResult && index === question.correct && (
                    <CheckCircle className="w-5 h-5 text-green-400 ml-auto" />
                  )}
                  {showResult && index === selectedAnswer && index !== question.correct && (
                    <XCircle className="w-5 h-5 text-red-400 ml-auto" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Explanation */}
          {showResult && (
            <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg">
              <h3 className="text-blue-400 font-bold mb-2">Explanation:</h3>
              <p className="text-blue-200 text-sm">{question.explanation}</p>
            </div>
          )}

          {/* Next Button */}
          {showResult && (
            <button
              onClick={nextQuestion}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors font-bold"
            >
              {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinalQuiz;