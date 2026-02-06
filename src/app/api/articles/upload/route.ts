import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { createArticle, getKBInstanceByUserId } from '@/lib/db';
import Papa from 'papaparse';

interface CSVRow {
  title: string;
  category?: string;
  content: string;
  tags?: string;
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

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const csvText = await file.text();

    const result = Papa.parse<CSVRow>(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
    });

    if (result.errors.length > 0) {
      return NextResponse.json(
        { error: 'CSV parsing errors', details: result.errors.map(e => e.message) },
        { status: 400 }
      );
    }

    let created = 0;
    const errors: string[] = [];

    for (let i = 0; i < result.data.length; i++) {
      const row = result.data[i];

      if (!row.title || !row.content) {
        errors.push(`Row ${i + 1}: Missing title or content`);
        continue;
      }

      try {
        const tags = row.tags
          ? row.tags.split(',').map(t => t.trim()).filter(t => t.length > 0)
          : [];

        createArticle(
          kb.id,
          row.title.trim(),
          row.content.trim(),
          user.id,
          row.category?.trim() || null,
          tags
        );

        created++;
      } catch (err) {
        errors.push(`Row ${i + 1}: Failed to create article`);
      }
    }

    return NextResponse.json({ created, errors, total: result.data.length });
  } catch (error) {
    console.error('CSV upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
