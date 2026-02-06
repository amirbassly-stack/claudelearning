import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import {
  getArticlesByKBId,
  getKBInstanceByUserId,
  getProductContextByKBId,
} from '@/lib/db';
import Anthropic from '@anthropic-ai/sdk';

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
    const { industry } = body;

    if (!industry) {
      return NextResponse.json(
        { error: 'Industry is required' },
        { status: 400 }
      );
    }

    const articles = getArticlesByKBId(kb.id);
    if (articles.length === 0) {
      return NextResponse.json(
        { error: 'No articles to review' },
        { status: 400 }
      );
    }

    // Get product context if available
    const productContext = getProductContextByKBId(kb.id);

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI review is not configured. Please set ANTHROPIC_API_KEY.' },
        { status: 503 }
      );
    }

    const client = new Anthropic({ apiKey });

    // Build the prompt
    const articlesText = articles
      .map(
        (a, i) =>
          `Article ${i + 1}: "${a.title}" (Category: ${a.category || 'None'})\n${a.content}`
      )
      .join('\n\n---\n\n');

    const contextInfo = productContext
      ? `\nProduct Context:
- Product: ${productContext.product_name || 'Unknown'}
- Description: ${productContext.product_description || 'Not provided'}
- Technical Level: ${productContext.technical_skill_level || 'Unknown'}
- Tone Preference: ${productContext.tone_preference || 'Unknown'}
- Primary Use Case: ${productContext.primary_use_case || 'Unknown'}\n`
      : '';

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `You are a knowledge base quality analyst for the ${industry} industry. Review the following knowledge base articles and provide a comprehensive quality assessment.
${contextInfo}
Here are the articles:

${articlesText}

Provide your response as a JSON object with this structure:
{
  "overall_score": <number 0-100>,
  "summary": "<brief summary of KB quality>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "improvements": ["<improvement 1>", "<improvement 2>", ...],
  "industry_specific": ["<industry-specific recommendation 1>", ...],
  "recommendations": ["<actionable recommendation 1>", ...]
}

Return ONLY the JSON object, no other text.`,
        },
      ],
    });

    const responseText =
      message.content[0].type === 'text' ? message.content[0].text : '';

    let review;
    try {
      review = JSON.parse(responseText);
    } catch {
      review = {
        overall_score: 50,
        summary: 'Review completed but could not parse structured results.',
        strengths: ['Articles are present in the knowledge base'],
        improvements: ['Consider adding more detailed content'],
        industry_specific: [],
        recommendations: ['Review the AI analysis for more details'],
        raw_response: responseText,
      };
    }

    return NextResponse.json({ review });
  } catch (error) {
    console.error('AI review error:', error);
    return NextResponse.json(
      { error: 'Failed to complete AI review' },
      { status: 500 }
    );
  }
}
