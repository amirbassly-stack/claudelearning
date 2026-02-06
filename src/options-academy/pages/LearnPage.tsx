// Learn Page Component
import { useState, useMemo } from 'react';
import { lessons, lessonsByCategory } from '../data/lessons';
import { getStrategyById } from '../data/spreadStrategies';
import { LessonViewer } from '../components/LessonViewer';
import type { Lesson, LessonCategory, Difficulty } from '../types/options';
import { BookOpen, CheckCircle, Filter } from 'lucide-react';
import type { Page } from '../components/Navigation';

interface LearnPageProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  onNavigate: (page: Page) => void;
}

const categoryLabels: Record<LessonCategory, string> = {
  basics: 'Options Basics',
  strategies: 'Trading Strategies',
  'risk-management': 'Risk Management',
  advanced: 'Advanced Topics',
};

const categoryOrder: LessonCategory[] = ['basics', 'strategies', 'risk-management', 'advanced'];

const difficultyColors: Record<Difficulty, string> = {
  beginner: 'bg-green-500/20 text-green-400',
  intermediate: 'bg-yellow-500/20 text-yellow-400',
  advanced: 'bg-red-500/20 text-red-400',
};

export function LearnPage({ completedLessons, onCompleteLesson, onNavigate }: LearnPageProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [filterCategory, setFilterCategory] = useState<LessonCategory | 'all'>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'all'>('all');

  const filteredLessons = useMemo(() => {
    return lessons.filter(lesson => {
      if (filterCategory !== 'all' && lesson.category !== filterCategory) return false;
      if (filterDifficulty !== 'all' && lesson.difficulty !== filterDifficulty) return false;
      return true;
    });
  }, [filterCategory, filterDifficulty]);

  const progressByCategory = useMemo(() => {
    return categoryOrder.reduce((acc, category) => {
      const categoryLessons = lessonsByCategory[category] || [];
      const completed = categoryLessons.filter(l => completedLessons.includes(l.id)).length;
      acc[category] = {
        total: categoryLessons.length,
        completed,
        percentage: categoryLessons.length > 0 ? Math.round((completed / categoryLessons.length) * 100) : 0,
      };
      return acc;
    }, {} as Record<LessonCategory, { total: number; completed: number; percentage: number }>);
  }, [completedLessons]);

  const totalProgress = useMemo(() => {
    const completed = completedLessons.length;
    const total = lessons.length;
    return {
      completed,
      total,
      percentage: Math.round((completed / total) * 100),
    };
  }, [completedLessons]);

  // Get related strategies for current lesson
  const relatedStrategies = useMemo(() => {
    if (!selectedLesson?.relatedStrategies) return [];
    return selectedLesson.relatedStrategies
      .map(id => getStrategyById(id))
      .filter(Boolean)
      .map(s => ({ id: s!.id, name: s!.name }));
  }, [selectedLesson]);

  const handleStrategyClick = (_strategyId: string) => {
    // Navigate to strategies page - in a real app, this would pass the strategy ID
    onNavigate('strategies');
  };

  if (selectedLesson) {
    return (
      <div className="max-w-6xl mx-auto">
        <LessonViewer
          lesson={selectedLesson}
          onBack={() => setSelectedLesson(null)}
          onComplete={() => {
            onCompleteLesson(selectedLesson.id);
          }}
          isCompleted={completedLessons.includes(selectedLesson.id)}
          relatedStrategies={relatedStrategies}
          onStrategyClick={handleStrategyClick}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Learning Center</h1>
        <p className="text-gray-400">
          Master options trading through structured lessons covering basics to advanced strategies.
        </p>
      </div>

      {/* Overall Progress */}
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Your Progress</h2>
          <span className="text-sm text-gray-400">
            {totalProgress.completed} of {totalProgress.total} lessons completed
          </span>
        </div>

        <div className="h-3 bg-gray-700 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
            style={{ width: `${totalProgress.percentage}%` }}
          />
        </div>

        {/* Category Progress */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categoryOrder.map(category => {
            const progress = progressByCategory[category];
            return (
              <div key={category} className="bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">{categoryLabels[category]}</div>
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">{progress.percentage}%</span>
                  <span className="text-xs text-gray-400">{progress.completed}/{progress.total}</span>
                </div>
                <div className="h-1 bg-gray-700 rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-purple-500 transition-all"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as LessonCategory | 'all')}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="all">All Categories</option>
            {categoryOrder.map(cat => (
              <option key={cat} value={cat}>{categoryLabels[cat]}</option>
            ))}
          </select>
        </div>

        <select
          value={filterDifficulty}
          onChange={(e) => setFilterDifficulty(e.target.value as Difficulty | 'all')}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {/* Lessons Grid */}
      <div className="space-y-8">
        {(filterCategory === 'all' ? categoryOrder : [filterCategory]).map(category => {
          const categoryLessons = filteredLessons.filter(l => l.category === category);
          if (categoryLessons.length === 0) return null;

          return (
            <div key={category}>
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                {categoryLabels[category]}
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                {categoryLessons.map(lesson => {
                  const isCompleted = completedLessons.includes(lesson.id);

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`text-left bg-gray-800 hover:bg-gray-750 border rounded-xl p-5 transition-all ${
                        isCompleted
                          ? 'border-green-500/30 hover:border-green-500/50'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[lesson.difficulty]}`}>
                              {lesson.difficulty}
                            </span>
                            {isCompleted && (
                              <span className="flex items-center gap-1 text-xs text-green-400">
                                <CheckCircle className="w-3 h-3" />
                                Completed
                              </span>
                            )}
                          </div>
                          <h4 className="text-lg font-semibold text-white">{lesson.title}</h4>
                        </div>
                      </div>

                      <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                        {lesson.keyTakeaways[0]}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{lesson.keyTakeaways.length} key takeaways</span>
                        {lesson.relatedStrategies && (
                          <>
                            <span>•</span>
                            <span>{lesson.relatedStrategies.length} related strategies</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {filteredLessons.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No lessons match your filters.</p>
        </div>
      )}
    </div>
  );
}
