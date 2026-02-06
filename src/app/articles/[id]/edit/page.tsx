'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ArticleEditor from '@/components/ArticleEditor';
import { useRouter, useParams } from 'next/navigation';
import type { Article } from '@/types/article';

export default function EditArticlePage() {
  const { loading: authLoading, isAuthenticated, getToken } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const handleSave = async (data: {
    title: string;
    category: string;
    content: string;
    tags: string[];
  }) => {
    setSaving(true);
    try {
      const token = getToken();
      const response = await fetch(`/api/articles/${params.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push(`/articles/${params.id}`);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update article');
      }
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Article</h1>
        <div className="bg-white rounded-lg shadow-md p-8">
          <ArticleEditor
            article={article}
            onSave={handleSave}
            onCancel={() => router.push(`/articles/${params.id}`)}
            loading={saving}
          />
        </div>
      </div>
    </div>
  );
}
