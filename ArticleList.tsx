'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Article } from '@/types/article';
import { format } from 'date-fns';

interface ArticleListProps {
  articles: Article[];
  onDelete: (id: number) => Promise<void>;
  onSearch: (query: string) => void;
  viewMode?: 'grid' | 'list';
}

export default function ArticleList({ articles, onDelete, onSearch, viewMode = 'list' }: ArticleListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Get unique categories
  const categories = Array.from(new Set(articles.map(a => a.category).filter(Boolean))) as string[];

  // Filter articles by category
  const filteredArticles = selectedCategory
    ? articles.filter(a => a.category === selectedCategory)
    : articles;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      setDeletingId(id);
      try {
        await onDelete(id);
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, content, or tags..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium whitespace-nowrap"
          >
            🔍 Search
          </button>
        </form>

        {/* Category Filter Dropdown */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="category-filter" className="text-sm font-medium text-gray-700 whitespace-nowrap">
              Filter by Category:
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Categories ({articles.length})</option>
              {categories.map((category) => {
                const count = articles.filter(a => a.category === category).length;
                return (
                  <option key={category} value={category}>
                    {category} ({count})
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <div>
          Showing <span className="font-semibold text-gray-900">{filteredArticles.length}</span> article{filteredArticles.length !== 1 ? 's' : ''}
          {selectedCategory && (
            <span>
              {' '}in <span className="font-semibold text-blue-600">{selectedCategory}</span>
              <button
                onClick={() => setSelectedCategory('')}
                className="ml-2 text-blue-600 hover:text-blue-700 underline"
              >
                Clear filter
              </button>
            </span>
          )}
        </div>
        {categories.length > 0 && (
          <div className="text-gray-500">
            {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'} total
          </div>
        )}
      </div>

      {/* Articles Grid/List */}
      {filteredArticles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-2 text-gray-500">No articles found.</p>
          {searchQuery && (
            <p className="mt-1 text-sm text-gray-400">
              Try adjusting your search or{' '}
              <button
                onClick={() => setSearchQuery('')}
                className="text-blue-600 hover:text-blue-700 underline"
              >
                clear search
              </button>
            </p>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-indigo-200 transition-all group"
            >
              <Link
                href={`/articles/${article.id}`}
                className="block"
              >
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600 mb-2 line-clamp-2">
                  {article.title}
                </h3>
              </Link>

              <div className="flex items-center gap-2 mb-3">
                {article.category && (
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium text-xs">
                    {article.category}
                  </span>
                )}
                <span className="text-xs text-slate-500">
                  {format(new Date(article.updated_at), 'MMM d, yyyy')}
                </span>
              </div>

              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {article.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                  {article.tags.length > 3 && (
                    <span className="text-xs text-slate-400">+{article.tags.length - 3}</span>
                  )}
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <Link
                  href={`/articles/${article.id}/edit`}
                  className="flex-1 px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg font-medium text-center transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(article.id, article.title)}
                  disabled={deletingId === article.id}
                  className="flex-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium disabled:opacity-50 transition-colors"
                >
                  {deletingId === article.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-indigo-200 transition-all"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    href={`/articles/${article.id}`}
                    className="text-lg font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {article.title}
                  </Link>
                  <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                    {article.category && (
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-medium text-xs">
                        {article.category}
                      </span>
                    )}
                    <span className="text-xs">
                      Updated {format(new Date(article.updated_at), 'MMM d, yyyy')}
                    </span>
                  </div>
                  {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {article.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 ml-4">
                  <Link
                    href={`/articles/${article.id}/edit`}
                    className="px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg font-medium transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(article.id, article.title)}
                    disabled={deletingId === article.id}
                    className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium disabled:opacity-50 transition-colors"
                  >
                    {deletingId === article.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
