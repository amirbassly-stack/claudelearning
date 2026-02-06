// Quiz Component
import { useState, useMemo } from 'react';
import type { QuizQuestion, QuizResult } from '../types/options';
import { CheckCircle, XCircle, ArrowRight, RotateCcw, Trophy, Target } from 'lucide-react';

interface QuizProps {
  questions: QuizQuestion[];
  title?: string;
  onComplete?: (result: QuizResult) => void;
}

type QuizState = 'active' | 'reviewing' | 'complete';

export function Quiz({ questions, title = 'Knowledge Check', onComplete }: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [state, setState] = useState<QuizState>('active');

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = selectedAnswers[currentQuestion?.id];
  const isCorrect = selectedAnswer === currentQuestion?.correctAnswer;

  const results = useMemo(() => {
    if (state !== 'complete') return null;

    const correctCount = questions.filter(
      q => selectedAnswers[q.id] === q.correctAnswer
    ).length;

    const incorrectQuestions = questions.filter(
      q => selectedAnswers[q.id] !== q.correctAnswer
    );

    return {
      quizId: Date.now().toString(),
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectQuestions,
      completedAt: new Date().toISOString(),
    };
  }, [state, questions, selectedAnswers]);

  const handleSelectAnswer = (answerIndex: number) => {
    if (showExplanation) return; // Don't allow changes after revealing

    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answerIndex,
    }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowExplanation(false);
    } else {
      setState('complete');
      if (onComplete && results) {
        onComplete(results);
      }
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswers({});
    setShowExplanation(false);
    setState('active');
  };

  // Results screen
  if (state === 'complete' && results) {
    const percentage = Math.round((results.correctAnswers / results.totalQuestions) * 100);
    const isPassing = percentage >= 70;

    return (
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
            isPassing ? 'bg-green-500/20' : 'bg-yellow-500/20'
          }`}>
            {isPassing ? (
              <Trophy className="w-10 h-10 text-green-400" />
            ) : (
              <Target className="w-10 h-10 text-yellow-400" />
            )}
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">
            {isPassing ? 'Great Job!' : 'Keep Learning!'}
          </h2>

          <p className="text-gray-400 mb-6">
            You scored {results.correctAnswers} out of {results.totalQuestions} ({percentage}%)
          </p>

          {/* Score breakdown */}
          <div className="flex justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">{results.correctAnswers}</div>
              <div className="text-sm text-gray-500">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-400">{results.incorrectAnswers.length}</div>
              <div className="text-sm text-gray-500">Incorrect</div>
            </div>
          </div>

          {/* Review incorrect answers */}
          {results.incorrectAnswers.length > 0 && (
            <div className="text-left mb-6">
              <h3 className="text-lg font-semibold text-white mb-3">Review These Topics:</h3>
              <div className="space-y-3">
                {results.incorrectAnswers.map(q => (
                  <div key={q.id} className="bg-gray-900/50 rounded-lg p-4">
                    <p className="text-gray-300 text-sm mb-2">{q.question}</p>
                    <p className="text-green-400 text-sm">
                      Correct: {q.options[q.correctAnswer]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleRestart}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white transition-colors mx-auto"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Question screen
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <span className="text-sm text-gray-400">
          Question {currentIndex + 1} of {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-700 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-purple-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="mb-6">
        <p className="text-lg text-white mb-1">{currentQuestion.question}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          currentQuestion.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400' :
          currentQuestion.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
          'bg-red-500/20 text-red-400'
        }`}>
          {currentQuestion.difficulty}
        </span>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectAnswer = index === currentQuestion.correctAnswer;

          let bgColor = 'bg-gray-700 hover:bg-gray-600';
          let borderColor = 'border-gray-600';
          let textColor = 'text-gray-300';

          if (showExplanation) {
            if (isCorrectAnswer) {
              bgColor = 'bg-green-500/20';
              borderColor = 'border-green-500';
              textColor = 'text-green-400';
            } else if (isSelected && !isCorrectAnswer) {
              bgColor = 'bg-red-500/20';
              borderColor = 'border-red-500';
              textColor = 'text-red-400';
            } else {
              bgColor = 'bg-gray-800';
              textColor = 'text-gray-500';
            }
          } else if (isSelected) {
            bgColor = 'bg-purple-500/20';
            borderColor = 'border-purple-500';
            textColor = 'text-purple-400';
          }

          return (
            <button
              key={index}
              onClick={() => handleSelectAnswer(index)}
              disabled={showExplanation}
              className={`w-full text-left p-4 rounded-lg border ${borderColor} ${bgColor} ${textColor} transition-all flex items-center gap-3`}
            >
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border ${borderColor}`}>
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1">{option}</span>
              {showExplanation && isCorrectAnswer && (
                <CheckCircle className="w-5 h-5 text-green-400" />
              )}
              {showExplanation && isSelected && !isCorrectAnswer && (
                <XCircle className="w-5 h-5 text-red-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div className={`p-4 rounded-lg mb-6 ${isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-yellow-500/10 border border-yellow-500/30'}`}>
          <div className="flex items-center gap-2 mb-2">
            {isCorrect ? (
              <CheckCircle className="w-5 h-5 text-green-400" />
            ) : (
              <XCircle className="w-5 h-5 text-yellow-400" />
            )}
            <span className={`font-semibold ${isCorrect ? 'text-green-400' : 'text-yellow-400'}`}>
              {isCorrect ? 'Correct!' : 'Not quite right'}
            </span>
          </div>
          <p className="text-gray-300 text-sm">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Next button */}
      {showExplanation && (
        <div className="flex justify-end">
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white transition-colors"
          >
            {currentIndex < questions.length - 1 ? (
              <>
                Next Question
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>
                See Results
                <Trophy className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
