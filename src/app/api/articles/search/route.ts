import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import {
  searchArticles,
  getKBInstanceByUserId,
  trackSearch,
} from '@/lib/db';
import { parseArticles } from '@/types/article';
import type { ArticleDTO } from '@/types/article';

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) return authResult;

    const { user } = authResult;
    const kb = getKBInstanceByUserId(user.id);

    if (!kb) {
      return NextResponse.json({ articles: [], total: 0 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    const rawArticles = searchArticles(kb.id, query) as unknown as ArticleDTO[];
    const articles = parseArticles(rawArticles);

    // Track the search
    trackSearch(kb.id, query, articles.length);

    return NextResponse.json({ articles, total: articles.length });
  } catch (error) {
    console.error('Search articles error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
