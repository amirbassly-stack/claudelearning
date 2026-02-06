'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Article } from '@/types/article';
import { format } from 'date-fns';
import Link from 'next/link';

interface ArticleViewerProps {
  article: Article;
  onBack: () => void;
}

export default function ArticleViewer({ article, onBack }: ArticleViewerProps) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="mb-4 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to articles
      </button>

      {/* Article Header */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{article.title}</h1>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          {article.category && (
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
              {article.category}
            </span>
          )}
          <span>Updated {format(new Date(article.updated_at), 'MMMM d, yyyy')}</span>
        </div>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-sm px-3 py-1 bg-gray-100 text-gray-600 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Article Content */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="prose prose-blue max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {article.content}
          </ReactMarkdown>
        </div>
      </div>

      {/* Edit Link */}
      <div className="mt-6 text-center">
        <Link
          href={`/articles/${article.id}/edit`}
          className="inline-block px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          Edit Article
        </Link>
      </div>
    </div>
  );
}
