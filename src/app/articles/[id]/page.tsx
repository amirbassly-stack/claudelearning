'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ArticleViewer from '@/components/ArticleViewer';
import { useRouter, useParams } from 'next/navigation';
import type { Article } from '@/types/article';

export default function ViewArticlePage() {
  const { loading: authLoading, isAuthenticated, getToken } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/');
      return;
    }

    if (isAuthenticated && params.id) {
      fetchArticle();
    }
  }, [authLoading, isAuthenticated, params.id]);

  const fetchArticle = async () => {
    try {
      const token = getToken();
      const response = await fetch(`/api/articles/${params.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setArticle(data.article);
      } else {
        router.push('/articles');
      }
    } catch (error) {
      console.error('Error fetching article:', error);
      router.push('/articles');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Article not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <ArticleViewer
          article={article}
          onBack={() => router.push('/articles')}
        />
      </div>
    </div>
  );
}
