import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, getTokenFromRequest } from './jwt';
import { getUserById } from '../db';
import type { User } from '../db/schema';
import { hasKBAccess as checkKBAccess } from '../db';

export interface AuthenticatedRequest extends NextRequest {
  user?: User;
}

/**
 * Middleware to require authentication
 * Extracts user from JWT token and attaches to request
 */
export async function requireAuth(request: NextRequest): Promise<{ user: User } | NextResponse> {
  const token = getTokenFromRequest(request);

  if (!token) {
    return NextResponse.json(
      { error: 'Authentication required. Please provide a valid token.' },
      { status: 401 }
    );
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: 'Invalid or expired token.' },
      { status: 401 }
    );
  }

  const user = getUserById(payload.userId);
  if (!user) {
    return NextResponse.json(
      { error: 'User not found.' },
      { status: 401 }
    );
  }

  // Return user object if authentication successful
  return { user };
}

/**
 * Check if user has access to a specific KB
 * Returns true if user is owner or team member
 */
export function requireKBAccess(userId: number, kbId: number): boolean {
  return checkKBAccess(userId, kbId);
}

/**
 * Extract user from request or throw error
 * Helper for API routes
 */
export async function getUserFromRequest(request: NextRequest): Promise<User> {
  const result = await requireAuth(request);

  if (result instanceof NextResponse) {
    throw new Error('Unauthorized');
  }

  return result.user;
}
