import { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import type { Page } from './components/Navigation';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { StrategiesPage } from './pages/StrategiesPage';
import { PracticePage } from './pages/PracticePage';
import { QuizPage } from './pages/QuizPage';
import { JobSearchPage } from './pages/JobSearchPage';
import type { QuizResult, UserProgress } from './types/options';

const PROGRESS_STORAGE_KEY = 'options-academy-progress';

const defaultProgress: UserProgress = {
  completedLessons: [],
  quizResults: [],
  paperTradingStats: {
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    totalPnL: 0,
  },
};

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [userProgress, setUserProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultProgress;
      }
    }
    return defaultProgress;
  });

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(userProgress));
  }, [userProgress]);

  const handleCompleteLesson = (lessonId: string) => {
    setUserProgress(prev => ({
      ...prev,
      completedLessons: prev.completedLessons.includes(lessonId)
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId],
    }));
  };

  const handleQuizComplete = (result: QuizResult) => {
    setUserProgress(prev => ({
      ...prev,
      quizResults: [...prev.quizResults, result],
    }));
  };

  const handleTradeComplete = () => {
    setUserProgress(prev => ({
      ...prev,
      paperTradingStats: {
        ...prev.paperTradingStats,
        totalTrades: prev.paperTradingStats.totalTrades + 1,
      },
    }));
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'learn':
        return (
          <LearnPage
            completedLessons={userProgress.completedLessons}
            onCompleteLesson={handleCompleteLesson}
            onNavigate={setCurrentPage}
          />
        );
      case 'strategies':
        return <StrategiesPage />;
      case 'practice':
        return <PracticePage onTradeComplete={handleTradeComplete} />;
      case 'quiz':
        return (
          <QuizPage
            quizResults={userProgress.quizResults}
            onQuizComplete={handleQuizComplete}
          />
        );
      case 'jobs':
        return <JobSearchPage />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="px-4 py-8">
        {renderPage()}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            Options Academy - Educational Options Trading Simulator
          </p>
          <p className="text-gray-600 text-xs mt-2">
            For educational purposes only. Not financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
