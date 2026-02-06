import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { signToken } from '@/lib/auth/jwt';
import { createUser, getUserByEmail, createKBInstance, createTheme } from '@/lib/db';
import { PRESET_THEMES } from '@/lib/db/schema';
import { generateUniqueSlug } from '@/lib/utils/slugify';
import type { SignupRequest, AuthResponse, ErrorResponse } from '@/types/auth';

export async function POST(request: NextRequest) {
  try {
    const body: SignupRequest = await request.json();
    const { email, password, name } = body;

    // Validate input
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

    // Check if user already exists
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' } as ErrorResponse,
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = createUser(email, passwordHash, name || null);

    // Create KB instance for user
    const kbName = name ? `${name}'s Knowledge Base` : 'My Knowledge Base';
    const slug = generateUniqueSlug(kbName);
    const kbInstance = createKBInstance(user.id, slug, kbName, `Welcome to ${kbName}`);

    // Create default theme for KB
    createTheme(kbInstance.id, PRESET_THEMES.default);

    // Generate JWT token
    const token = signToken({ userId: user.id, email: user.email });

    // Return user data and token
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
