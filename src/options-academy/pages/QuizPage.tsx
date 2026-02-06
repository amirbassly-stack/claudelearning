// Quiz Page Component
import { useState } from 'react';
import { Quiz } from '../components/Quiz';
import { getRandomQuestions } from '../data/quizzes';
import type { QuizResult, LessonCategory, Difficulty } from '../types/options';
import { HelpCircle, Trophy, Target, Brain, Zap } from 'lucide-react';

interface QuizPageProps {
  quizResults: QuizResult[];
  onQuizComplete: (result: QuizResult) => void;
}

type QuizMode = 'select' | 'active';

interface QuizConfig {
  title: string;
  questions: ReturnType<typeof getRandomQuestions>;
}

const quizTypes = [
  {
    id: 'quick',
    title: 'Quick Quiz',
    description: '5 random questions to test your knowledge',
    icon: Zap,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/20',
    questionCount: 5,
  },
  {
    id: 'comprehensive',
    title: 'Comprehensive Quiz',
    description: '15 questions covering all topics',
    icon: Brain,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    questionCount: 15,
  },
  {
    id: 'basics',
    title: 'Options Basics',
    description: 'Focus on fundamental concepts',
    icon: Target,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    category: 'basics' as LessonCategory,
    questionCount: 8,
  },
  {
    id: 'strategies',
    title: 'Strategy Quiz',
    description: 'Test your knowledge of spreads and strategies',
    icon: HelpCircle,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    category: 'strategies' as LessonCategory,
    questionCount: 8,
  },
  {
    id: 'advanced',
    title: 'Advanced Challenge',
    description: 'For experienced traders only',
    icon: Trophy,
    color: 'text-red-400',
    bgColor: 'bg-red-500/20',
    difficulty: 'advanced' as Difficulty,
    questionCount: 10,
  },
];

export function QuizPage({ quizResults, onQuizComplete }: QuizPageProps) {
  const [mode, setMode] = useState<QuizMode>('select');
  const [currentQuiz, setCurrentQuiz] = useState<QuizConfig | null>(null);

  const totalQuizzesTaken = quizResults.length;
  const averageScore = quizResults.length > 0
    ? Math.round(
        quizResults.reduce((sum, r) => sum + (r.correctAnswers / r.totalQuestions) * 100, 0) /
        quizResults.length
      )
    : 0;
  const bestScore = quizResults.length > 0
    ? Math.max(...quizResults.map(r => Math.round((r.correctAnswers / r.totalQuestions) * 100)))
    : 0;

  const startQuiz = (quizTypeId: string) => {
    const quizType = quizTypes.find(q => q.id === quizTypeId);
    if (!quizType) return;

    const questions = getRandomQuestions(
      quizType.questionCount,
      quizType.category,
      quizType.difficulty
    );

    setCurrentQuiz({
      title: quizType.title,
      questions,
    });
    setMode('active');
  };

  const handleQuizComplete = (result: QuizResult) => {
    onQuizComplete(result);
    // Don't automatically go back - let user see results
  };

  const handleBackToSelect = () => {
    setMode('select');
    setCurrentQuiz(null);
  };

  // Active Quiz
  if (mode === 'active' && currentQuiz) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          onClick={handleBackToSelect}
          className="text-gray-400 hover:text-white mb-6 text-sm"
        >
          &larr; Back to Quiz Selection
        </button>

        <Quiz
          questions={currentQuiz.questions}
          title={currentQuiz.title}
          onComplete={handleQuizComplete}
        />
      </div>
    );
  }

  // Quiz Selection
  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Knowledge Quizzes</h1>
        <p className="text-gray-400">
          Test your understanding of options trading concepts with our interactive quizzes.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 text-center">
          <div className="text-3xl font-bold text-white">{totalQuizzesTaken}</div>
          <div className="text-sm text-gray-400">Quizzes Taken</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 text-center">
          <div className="text-3xl font-bold text-purple-400">{averageScore}%</div>
          <div className="text-sm text-gray-400">Average Score</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 text-center">
          <div className="text-3xl font-bold text-green-400">{bestScore}%</div>
          <div className="text-sm text-gray-400">Best Score</div>
        </div>
      </div>

      {/* Quiz Types */}
      <h2 className="text-xl font-semibold text-white mb-4">Choose a Quiz</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {quizTypes.map((quiz) => {
          const Icon = quiz.icon;
          return (
            <button
              key={quiz.id}
              onClick={() => startQuiz(quiz.id)}
              className="text-left bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-xl p-6 transition-all group"
            >
              <div className={`inline-flex p-3 rounded-lg ${quiz.bgColor} mb-4`}>
                <Icon className={`w-6 h-6 ${quiz.color}`} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-purple-400 transition-colors">
                {quiz.title}
              </h3>
              <p className="text-gray-400 text-sm mb-3">{quiz.description}</p>
              <div className="text-xs text-gray-500">
                {quiz.questionCount} questions
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Results */}
      {quizResults.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Results</h2>
          <div className="space-y-3">
            {quizResults.slice(-5).reverse().map((result, index) => {
              const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);
              const isPassing = percentage >= 70;

              return (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    {isPassing ? (
                      <Trophy className="w-5 h-5 text-green-400" />
                    ) : (
                      <Target className="w-5 h-5 text-yellow-400" />
                    )}
                    <div>
                      <div className="text-white">
                        {result.correctAnswers} / {result.totalQuestions} correct
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(result.completedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${isPassing ? 'text-green-400' : 'text-yellow-400'}`}>
                    {percentage}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
        <h3 className="text-blue-400 font-semibold mb-2">Study Tips</h3>
        <ul className="text-gray-300 text-sm space-y-1">
          <li>• Review the Learning Center lessons before taking quizzes</li>
          <li>• Start with the Basics quiz if you're new to options</li>
          <li>• Read the explanations carefully for questions you get wrong</li>
          <li>• Aim for 80%+ before moving to advanced topics</li>
        </ul>
      </div>
    </div>
  );
}
