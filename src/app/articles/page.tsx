'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ArticleList from '@/components/ArticleList';
import CSVUploader from '@/components/CSVUploader';
import AIReview from '@/components/AIReview';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Article } from '@/types/article';

export default function ArticlesPage() {
  const { user, loading: authLoading, isAuthenticated, logout, getToken } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const router = useRouter();

  const fetchArticles = useCallback(async () => {
    try {
      const token = getToken();
      const response = await fetch('/api/articles', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setArticles(data.articles);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/');
      return;
    }
    if (isAuthenticated) {
      fetchArticles();
    }
  }, [authLoading, isAuthenticated, router, fetchArticles]);

  const handleDelete = async (id: number) => {
    const token = getToken();
    const response = await fetch(`/api/articles/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.ok) {
      setArticles(articles.filter(a => a.id !== id));
    }
  };

  const handleSearch = async (query: string) => {
    try {
      const token = getToken();
      const response = await fetch(`/api/articles/search?q=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setArticles(data.articles);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
            {user && (
              <p className="text-sm text-gray-500">Welcome, {user.name || user.email}</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex border border-gray-300 rounded-md overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-sm ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                List
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 text-sm ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
              >
                Grid
              </button>
            </div>
            <Link
              href="/articles/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-sm"
            >
              + New Article
            </Link>
            <button
              onClick={logout}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* CSV Uploader */}
        <CSVUploader onUploadSuccess={fetchArticles} getToken={getToken} />

        {/* AI Review */}
        <AIReview getToken={getToken} articlesCount={articles.length} />

        {/* Article List */}
        <ArticleList
          articles={articles}
          onDelete={handleDelete}
          onSearch={handleSearch}
          viewMode={viewMode}
        />
      </main>
    </div>
  );
}
