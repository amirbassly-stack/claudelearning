'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ArticleEditor from '@/components/ArticleEditor';
import { useRouter } from 'next/navigation';

export default function NewArticlePage() {
  const { loading: authLoading, isAuthenticated, getToken } = useAuth();
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleSave = async (data: {
    title: string;
    category: string;
    content: string;
    tags: string[];
  }) => {
    setSaving(true);
    try {
      const token = getToken();
      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        router.push('/articles');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create article');
      }
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Article</h1>
        <div className="bg-white rounded-lg shadow-md p-8">
          <ArticleEditor
            onSave={handleSave}
            onCancel={() => router.push('/articles')}
            loading={saving}
          />
        </div>
      </div>
    </div>
  );
}
