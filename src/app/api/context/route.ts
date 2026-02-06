import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import {
  getKBInstanceByUserId,
  getProductContextByKBId,
  createProductContext,
  updateProductContext,
} from '@/lib/db';

export async function GET(request: NextRequest) {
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

    const context = getProductContextByKBId(kb.id);
    return NextResponse.json({ context: context || null });
  } catch (error) {
    console.error('Get context error:', error);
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

    // Check if context already exists
    let context = getProductContextByKBId(kb.id);

    if (!context) {
      context = createProductContext(kb.id, user.id);
    }

    // Update with provided data
    const updated = updateProductContext(kb.id, {
      product_name: body.product_name,
      product_description: body.product_description,
      user_personas: body.user_personas,
      technical_skill_level: body.technical_skill_level,
      primary_use_case: body.primary_use_case,
      industry: body.industry,
      regulatory_requirements: body.regulatory_requirements,
      company_size: body.company_size,
      tone_preference: body.tone_preference,
      current_pain_points: body.current_pain_points,
      biggest_challenge: body.biggest_challenge,
      completed: body.completed,
    });

    return NextResponse.json({ context: updated });
  } catch (error) {
    console.error('Save context error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
