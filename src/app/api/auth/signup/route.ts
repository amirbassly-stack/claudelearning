import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { signToken } from '@/lib/auth/jwt';
import { createUser, getUserByEmail, createKBInstance, createTheme } from '@/lib/db';
import { PRESET_THEMES } from '@/lib/db/schema';
import { generateUniqueSlug } from '@/lib/utils/slugify';
import type { AuthResponse, ErrorResponse } from '@/types/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' } as ErrorResponse,
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' } as ErrorResponse,
        { status: 400 }
      );
    }

    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' } as ErrorResponse,
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = createUser(email, passwordHash, name || null);

    const kbName = name ? `${name}'s Knowledge Base` : 'My Knowledge Base';
    const slug = generateUniqueSlug(kbName);
    const kbInstance = createKBInstance(user.id, slug, kbName, `Welcome to ${kbName}`);

    createTheme(kbInstance.id, PRESET_THEMES.default);

    const token = signToken({ userId: user.id, email: user.email });

    const response: AuthResponse = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
      },
      token,
      kb_slug: kbInstance.slug,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' } as ErrorResponse,
      { status: 500 }
    );
  }
}
