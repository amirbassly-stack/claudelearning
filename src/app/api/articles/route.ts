import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import {
  getArticlesByKBId,
  createArticle,
  getKBInstanceByUserId,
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

    const rawArticles = getArticlesByKBId(kb.id) as unknown as ArticleDTO[];
    const articles = parseArticles(rawArticles);

    return NextResponse.json({ articles, total: articles.length });
  } catch (error) {
    console.error('Get articles error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) return authResult;

    const { user } = authResult;
    const kb = getKBInstanceByUserId(user.id);

    if (!kb) {
      return NextResponse.json(
        { error: 'Knowledge base not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { title, category, content, tags } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const article = createArticle(
      kb.id,
      title,
      content,
      user.id,
      category || null,
      tags || []
    );

    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    console.error('Create article error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
