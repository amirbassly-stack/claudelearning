// Lesson Viewer Component
import type { Lesson } from '../types/options';
import { BookOpen, CheckCircle, ArrowLeft, ChevronRight } from 'lucide-react';

interface LessonViewerProps {
  lesson: Lesson;
  onBack?: () => void;
  onComplete?: () => void;
  isCompleted?: boolean;
  relatedStrategies?: { id: string; name: string }[];
  onStrategyClick?: (id: string) => void;
}

const difficultyColors = {
  beginner: 'bg-green-500/20 text-green-400',
  intermediate: 'bg-yellow-500/20 text-yellow-400',
  advanced: 'bg-red-500/20 text-red-400',
};

const categoryLabels = {
  basics: 'Options Basics',
  strategies: 'Trading Strategies',
  'risk-management': 'Risk Management',
  advanced: 'Advanced Topics',
};

// Simple markdown-like renderer
function renderContent(content: string): React.ReactElement {
  const lines = content.trim().split('\n');
  const elements: React.ReactElement[] = [];
  let inCodeBlock = false;
  let codeContent: string[] = [];
  let tableRows: string[][] = [];

  lines.forEach((line, index) => {
    // Code blocks
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={index} className="bg-gray-900 rounded-lg p-4 overflow-x-auto my-4 text-sm">
            <code className="text-gray-300">{codeContent.join('\n')}</code>
          </pre>
        );
        codeContent = [];
      }
      inCodeBlock = !inCodeBlock;
      return;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      return;
    }

    // Tables
    if (line.includes('|') && line.trim().startsWith('|')) {
      const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
      if (cells.length > 0 && !line.includes('---')) {
        tableRows.push(cells);
      }
      return;
    } else if (tableRows.length > 0) {
      // End of table
      elements.push(
        <div key={index} className="overflow-x-auto my-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                {tableRows[0].map((cell, i) => (
                  <th key={i} className="text-left p-2 text-gray-300 font-semibold">{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(1).map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-gray-800">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="p-2 text-gray-400">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
    }

    // Headings
    if (line.startsWith('# ')) {
      elements.push(
        <h1 key={index} className="text-2xl font-bold text-white mt-6 mb-4">
          {line.slice(2)}
        </h1>
      );
      return;
    }
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={index} className="text-xl font-bold text-white mt-6 mb-3">
          {line.slice(3)}
        </h2>
      );
      return;
    }
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={index} className="text-lg font-semibold text-white mt-4 mb-2">
          {line.slice(4)}
        </h3>
      );
      return;
    }

    // Lists
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const content = line.trim().slice(2);
      elements.push(
        <li key={index} className="text-gray-300 ml-4 my-1 list-disc">
          {renderInlineFormatting(content)}
        </li>
      );
      return;
    }

    if (/^\d+\.\s/.test(line.trim())) {
      const content = line.trim().replace(/^\d+\.\s/, '');
      elements.push(
        <li key={index} className="text-gray-300 ml-4 my-1 list-decimal">
          {renderInlineFormatting(content)}
        </li>
      );
      return;
    }

    // Empty lines
    if (line.trim() === '') {
      elements.push(<div key={index} className="h-2" />);
      return;
    }

    // Regular paragraphs
    elements.push(
      <p key={index} className="text-gray-300 my-2 leading-relaxed">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  // Handle any remaining table
  if (tableRows.length > 0) {
    elements.push(
      <div key="final-table" className="overflow-x-auto my-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700">
              {tableRows[0].map((cell, i) => (
                <th key={i} className="text-left p-2 text-gray-300 font-semibold">{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.slice(1).map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-gray-800">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="p-2 text-gray-400">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return <>{elements}</>;
}

function renderInlineFormatting(text: string): React.ReactNode {
  // Bold
  let result = text.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
  // Italic
  result = result.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');
  // Code
  result = result.replace(/`(.+?)`/g, '<code class="bg-gray-700 px-1 rounded text-purple-300">$1</code>');

  return <span dangerouslySetInnerHTML={{ __html: result }} />;
}

export function LessonViewer({
  lesson,
  onBack,
  onComplete,
  isCompleted = false,
  relatedStrategies,
  onStrategyClick,
}: LessonViewerProps) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Lessons
          </button>
        )}

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-500 uppercase tracking-wider">
                {categoryLabels[lesson.category]}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[lesson.difficulty]}`}>
                {lesson.difficulty}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white">{lesson.title}</h1>
          </div>
          {isCompleted && (
            <div className="flex items-center gap-1 text-green-400">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm">Completed</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="bg-gray-800 rounded-xl p-6 md:p-8 border border-gray-700">
        <article className="prose prose-invert max-w-none">
          {renderContent(lesson.content)}
        </article>
      </div>

      {/* Key Takeaways */}
      <div className="mt-6 bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-purple-400" />
          Key Takeaways
        </h3>
        <ul className="space-y-2">
          {lesson.keyTakeaways.map((takeaway, index) => (
            <li key={index} className="flex items-start gap-2 text-gray-300">
              <CheckCircle className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
              {takeaway}
            </li>
          ))}
        </ul>
      </div>

      {/* Related Strategies */}
      {relatedStrategies && relatedStrategies.length > 0 && (
        <div className="mt-6 bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Related Strategies</h3>
          <div className="flex flex-wrap gap-2">
            {relatedStrategies.map((strategy) => (
              <button
                key={strategy.id}
                onClick={() => onStrategyClick?.(strategy.id)}
                className="flex items-center gap-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-gray-300 hover:text-white transition-colors"
              >
                {strategy.name}
                <ChevronRight className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Complete Button */}
      {!isCompleted && onComplete && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={onComplete}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium text-white transition-colors"
          >
            <CheckCircle className="w-5 h-5" />
            Mark as Complete
          </button>
        </div>
      )}
    </div>
  );
}
