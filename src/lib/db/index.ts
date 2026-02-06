import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { User, KBInstance, Article, Theme, ArticleView, SearchQuery, TeamMember, SlackWorkspace } from './schema';

let db: Database.Database | null = null;

/**
 * Get or create database connection singleton
 */
export function getDB(): Database.Database {
  if (!db) {
    const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'database', 'kb-manager.db');
    const dbDir = path.dirname(dbPath);

    // Ensure database directory exists
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Run migrations
    runMigrations(db);
  }
  return db;
}

/**
 * Run all SQL migration files in order
 */
function runMigrations(database: Database.Database): void {
  const migrationsDir = path.join(process.cwd(), 'src', 'lib', 'db', 'migrations');

  if (!fs.existsSync(migrationsDir)) {
    console.warn('Migrations directory not found:', migrationsDir);
    return;
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort();

  files.forEach(file => {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    try {
      database.exec(sql);
      console.log(`✓ Migration ${file} executed successfully`);
    } catch (error) {
      console.error(`✗ Error executing migration ${file}:`, error);
      throw error;
    }
  });
}

/**
 * Close database connection
 */
export function closeDB(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// ===== USER QUERIES =====

export function createUser(email: string, passwordHash: string, name: string | null = null): User {
  const stmt = getDB().prepare(
    'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)'
  );
  const result = stmt.run(email, passwordHash, name);
  return getUserById(Number(result.lastInsertRowid))!;
}

export function getUserById(id: number): User | undefined {
  const stmt = getDB().prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id) as User | undefined;
}

export function getUserByEmail(email: string): User | undefined {
  const stmt = getDB().prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email) as User | undefined;
}

export function updateUser(id: number, data: Partial<Pick<User, 'name' | 'email'>>): User {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.email !== undefined) {
    fields.push('email = ?');
    values.push(data.email);
  }

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    const stmt = getDB().prepare(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`
    );
    stmt.run(...values);
  }

  return getUserById(id)!;
}

// ===== KB INSTANCE QUERIES =====

export function createKBInstance(userId: number, slug: string, name: string, headerText: string | null = null): KBInstance {
  const stmt = getDB().prepare(
    'INSERT INTO kb_instances (user_id, slug, name, header_text) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(userId, slug, name, headerText);
  return getKBInstanceById(Number(result.lastInsertRowid))!;
}

export function getKBInstanceById(id: number): KBInstance | undefined {
  const stmt = getDB().prepare('SELECT * FROM kb_instances WHERE id = ?');
  return stmt.get(id) as KBInstance | undefined;
}

export function getKBInstanceBySlug(slug: string): KBInstance | undefined {
  const stmt = getDB().prepare('SELECT * FROM kb_instances WHERE slug = ?');
  return stmt.get(slug) as KBInstance | undefined;
}

export function getKBInstanceByUserId(userId: number): KBInstance | undefined {
  const stmt = getDB().prepare('SELECT * FROM kb_instances WHERE user_id = ? LIMIT 1');
  return stmt.get(userId) as KBInstance | undefined;
}

export function updateKBInstance(id: number, data: Partial<Pick<KBInstance, 'name' | 'header_text' | 'is_public'>>): KBInstance {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.header_text !== undefined) {
    fields.push('header_text = ?');
    values.push(data.header_text);
  }
  if (data.is_public !== undefined) {
    fields.push('is_public = ?');
    values.push(data.is_public ? 1 : 0);
  }

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    const stmt = getDB().prepare(
      `UPDATE kb_instances SET ${fields.join(', ')} WHERE id = ?`
    );
    stmt.run(...values);
  }

  return getKBInstanceById(id)!;
}

// ===== ARTICLE QUERIES =====

export function createArticle(
  kbId: number,
  title: string,
  content: string,
  createdBy: number,
  category: string | null = null,
  tags: string[] = []
): Article {
  const stmt = getDB().prepare(
    'INSERT INTO articles (kb_id, title, category, content, tags, created_by) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const tagsJson = tags.length > 0 ? JSON.stringify(tags) : null;
  const result = stmt.run(kbId, title, category, content, tagsJson, createdBy);
  return getArticleById(Number(result.lastInsertRowid))!;
}

export function getArticleById(id: number): Article | undefined {
  const stmt = getDB().prepare('SELECT * FROM articles WHERE id = ?');
  return stmt.get(id) as Article | undefined;
}

export function getArticlesByKBId(kbId: number): Article[] {
  const stmt = getDB().prepare('SELECT * FROM articles WHERE kb_id = ? ORDER BY updated_at DESC');
  return stmt.all(kbId) as Article[];
}

export function updateArticle(
  id: number,
  data: Partial<Pick<Article, 'title' | 'category' | 'content' | 'tags'>>
): Article {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined) {
    fields.push('title = ?');
    values.push(data.title);
  }
  if (data.category !== undefined) {
    fields.push('category = ?');
    values.push(data.category);
  }
  if (data.content !== undefined) {
    fields.push('content = ?');
    values.push(data.content);
  }
  if (data.tags !== undefined) {
    fields.push('tags = ?');
    values.push(typeof data.tags === 'string' ? data.tags : JSON.stringify(data.tags));
  }

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    const stmt = getDB().prepare(
      `UPDATE articles SET ${fields.join(', ')} WHERE id = ?`
    );
    stmt.run(...values);
  }

  return getArticleById(id)!;
}

export function deleteArticle(id: number): void {
  const stmt = getDB().prepare('DELETE FROM articles WHERE id = ?');
  stmt.run(id);
}

export function searchArticles(kbId: number, query: string): Article[] {
  const stmt = getDB().prepare(`
    SELECT articles.* FROM articles
    JOIN articles_fts ON articles.id = articles_fts.rowid
    WHERE articles.kb_id = ? AND articles_fts MATCH ?
    ORDER BY rank
  `);
  return stmt.all(kbId, query) as Article[];
}

// ===== THEME QUERIES =====

export function createTheme(kbId: number, themeData: Partial<Omit<Theme, 'id' | 'kb_id' | 'created_at' | 'updated_at'>>): Theme {
  const stmt = getDB().prepare(`
    INSERT INTO themes (kb_id, theme_name, primary_color, secondary_color, bg_color, text_color, font_size, logo_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    kbId,
    themeData.theme_name || 'default',
    themeData.primary_color || '#3B82F6',
    themeData.secondary_color || '#10B981',
    themeData.bg_color || '#FFFFFF',
    themeData.text_color || '#1F2937',
    themeData.font_size || 16,
    themeData.logo_url || null
  );
  return getThemeByKBId(kbId)!;
}

export function getThemeByKBId(kbId: number): Theme | undefined {
  const stmt = getDB().prepare('SELECT * FROM themes WHERE kb_id = ?');
  return stmt.get(kbId) as Theme | undefined;
}

export function updateTheme(kbId: number, data: Partial<Omit<Theme, 'id' | 'kb_id' | 'created_at' | 'updated_at'>>): Theme {
  const fields: string[] = [];
  const values: any[] = [];

  const fieldMap: Record<string, any> = {
    theme_name: data.theme_name,
    primary_color: data.primary_color,
    secondary_color: data.secondary_color,
    bg_color: data.bg_color,
    text_color: data.text_color,
    font_size: data.font_size,
    logo_url: data.logo_url,
  };

  for (const [key, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(kbId);
    const stmt = getDB().prepare(
      `UPDATE themes SET ${fields.join(', ')} WHERE kb_id = ?`
    );
    stmt.run(...values);
  }

  return getThemeByKBId(kbId)!;
}

// ===== ANALYTICS QUERIES =====

export function trackArticleView(articleId: number, kbId: number): void {
  const stmt = getDB().prepare(
    'INSERT INTO article_views (article_id, kb_id) VALUES (?, ?)'
  );
  stmt.run(articleId, kbId);
}

export function trackSearch(kbId: number, query: string, resultsCount: number): void {
  const stmt = getDB().prepare(
    'INSERT INTO search_queries (kb_id, query, results_count) VALUES (?, ?, ?)'
  );
  stmt.run(kbId, query, resultsCount);
}

export function getTopArticles(kbId: number, days: number = 30, limit: number = 5): Array<{ article_id: number; title: string; view_count: number }> {
  const stmt = getDB().prepare(`
    SELECT
      a.id as article_id,
      a.title,
      COUNT(av.id) as view_count
    FROM articles a
    LEFT JOIN article_views av ON a.id = av.article_id
      AND av.viewed_at >= datetime('now', '-' || ? || ' days')
    WHERE a.kb_id = ?
    GROUP BY a.id
    ORDER BY view_count DESC
    LIMIT ?
  `);
  return stmt.all(days, kbId, limit) as Array<{ article_id: number; title: string; view_count: number }>;
}

export function getStaleArticles(kbId: number, daysSinceUpdate: number = 60): Array<{ id: number; title: string; days_since_update: number; view_count: number }> {
  const stmt = getDB().prepare(`
    SELECT
      a.id,
      a.title,
      CAST(julianday('now') - julianday(a.updated_at) AS INTEGER) as days_since_update,
      COUNT(av.id) as view_count
    FROM articles a
    LEFT JOIN article_views av ON a.id = av.article_id
    WHERE a.kb_id = ?
      AND julianday('now') - julianday(a.updated_at) > ?
    GROUP BY a.id
    ORDER BY days_since_update DESC
  `);
  return stmt.all(kbId, daysSinceUpdate) as Array<{ id: number; title: string; days_since_update: number; view_count: number }>;
}

export function getTopSearches(kbId: number, days: number = 30, limit: number = 10): Array<{ query: string; search_count: number }> {
  const stmt = getDB().prepare(`
    SELECT
      query,
      COUNT(*) as search_count
    FROM search_queries
    WHERE kb_id = ?
      AND searched_at >= datetime('now', '-' || ? || ' days')
    GROUP BY query
    ORDER BY search_count DESC
    LIMIT ?
  `);
  return stmt.all(kbId, days, limit) as Array<{ query: string; search_count: number }>;
}

export function getTotalViews(kbId: number, days: number = 30): number {
  const stmt = getDB().prepare(`
    SELECT COUNT(*) as count
    FROM article_views
    WHERE kb_id = ?
      AND viewed_at >= datetime('now', '-' || ? || ' days')
  `);
  const result = stmt.get(kbId, days) as { count: number };
  return result.count;
}

// ===== TEAM MEMBER QUERIES =====

export function addTeamMember(kbId: number, userId: number, invitedBy: number, role: 'owner' | 'editor' = 'editor'): TeamMember {
  const stmt = getDB().prepare(
    'INSERT INTO team_members (kb_id, user_id, role, invited_by) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(kbId, userId, role, invitedBy);
  const getStmt = getDB().prepare('SELECT * FROM team_members WHERE id = ?');
  return getStmt.get(result.lastInsertRowid) as TeamMember;
}

export function getTeamMembers(kbId: number): TeamMember[] {
  const stmt = getDB().prepare('SELECT * FROM team_members WHERE kb_id = ?');
  return stmt.all(kbId) as TeamMember[];
}

export function removeTeamMember(id: number): void {
  const stmt = getDB().prepare('DELETE FROM team_members WHERE id = ?');
  stmt.run(id);
}

export function hasKBAccess(userId: number, kbId: number): boolean {
  // Check if user is the owner
  const kb = getKBInstanceById(kbId);
  if (kb && kb.user_id === userId) {
    return true;
  }

  // Check if user is a team member
  const stmt = getDB().prepare(
    'SELECT COUNT(*) as count FROM team_members WHERE kb_id = ? AND user_id = ?'
  );
  const result = stmt.get(kbId, userId) as { count: number };
  return result.count > 0;
}

// ===== SLACK WORKSPACE QUERIES =====

export function createSlackWorkspace(
  kbId: number,
  teamId: string,
  accessToken: string,
  installedBy: number,
  teamName: string | null = null,
  botUserId: string | null = null
): SlackWorkspace {
  const stmt = getDB().prepare(`
    INSERT INTO slack_workspaces (kb_id, team_id, team_name, access_token, bot_user_id, installed_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(kbId, teamId, teamName, accessToken, botUserId, installedBy);
  const getStmt = getDB().prepare('SELECT * FROM slack_workspaces WHERE id = ?');
  return getStmt.get(result.lastInsertRowid) as SlackWorkspace;
}

export function getSlackWorkspaceByTeamId(teamId: string): SlackWorkspace | undefined {
  const stmt = getDB().prepare('SELECT * FROM slack_workspaces WHERE team_id = ?');
  return stmt.get(teamId) as SlackWorkspace | undefined;
}

export function getSlackWorkspaceByKBId(kbId: number): SlackWorkspace | undefined {
  const stmt = getDB().prepare('SELECT * FROM slack_workspaces WHERE kb_id = ?');
  return stmt.get(kbId) as SlackWorkspace | undefined;
}

export function deleteSlackWorkspace(id: number): void {
  const stmt = getDB().prepare('DELETE FROM slack_workspaces WHERE id = ?');
  stmt.run(id);
}

// ===== PRODUCT CONTEXT QUERIES =====

export interface ProductContext {
  id: number;
  kb_id: number;
  user_id: number;
  product_name: string | null;
  product_description: string | null;
  user_personas: string | null; // JSON array
  technical_skill_level: string | null;
  primary_use_case: string | null;
  industry: string | null;
  regulatory_requirements: string | null; // JSON array
  company_size: string | null;
  tone_preference: string | null;
  current_pain_points: string | null; // JSON array
  biggest_challenge: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export function createProductContext(kbId: number, userId: number): ProductContext {
  const stmt = getDB().prepare(`
    INSERT INTO product_contexts (kb_id, user_id)
    VALUES (?, ?)
  `);
  const result = stmt.run(kbId, userId);
  const getStmt = getDB().prepare('SELECT * FROM product_contexts WHERE id = ?');
  return getStmt.get(result.lastInsertRowid) as ProductContext;
}

export function getProductContextByKBId(kbId: number): ProductContext | undefined {
  const stmt = getDB().prepare('SELECT * FROM product_contexts WHERE kb_id = ?');
  return stmt.get(kbId) as ProductContext | undefined;
}

export function updateProductContext(
  kbId: number,
  data: {
    product_name?: string;
    product_description?: string;
    user_personas?: string[];
    technical_skill_level?: string;
    primary_use_case?: string;
    industry?: string;
    regulatory_requirements?: string[];
    company_size?: string;
    tone_preference?: string;
    current_pain_points?: string[];
    biggest_challenge?: string;
    completed?: boolean;
  }
): ProductContext | undefined {
  const updates: string[] = [];
  const values: any[] = [];

  if (data.product_name !== undefined) {
    updates.push('product_name = ?');
    values.push(data.product_name);
  }
  if (data.product_description !== undefined) {
    updates.push('product_description = ?');
    values.push(data.product_description);
  }
  if (data.user_personas !== undefined) {
    updates.push('user_personas = ?');
    values.push(JSON.stringify(data.user_personas));
  }
  if (data.technical_skill_level !== undefined) {
    updates.push('technical_skill_level = ?');
    values.push(data.technical_skill_level);
  }
  if (data.primary_use_case !== undefined) {
    updates.push('primary_use_case = ?');
    values.push(data.primary_use_case);
  }
  if (data.industry !== undefined) {
    updates.push('industry = ?');
    values.push(data.industry);
  }
  if (data.regulatory_requirements !== undefined) {
    updates.push('regulatory_requirements = ?');
    values.push(JSON.stringify(data.regulatory_requirements));
  }
  if (data.company_size !== undefined) {
    updates.push('company_size = ?');
    values.push(data.company_size);
  }
  if (data.tone_preference !== undefined) {
    updates.push('tone_preference = ?');
    values.push(data.tone_preference);
  }
  if (data.current_pain_points !== undefined) {
    updates.push('current_pain_points = ?');
    values.push(JSON.stringify(data.current_pain_points));
  }
  if (data.biggest_challenge !== undefined) {
    updates.push('biggest_challenge = ?');
    values.push(data.biggest_challenge);
  }
  if (data.completed !== undefined && data.completed) {
    updates.push('completed_at = CURRENT_TIMESTAMP');
  }

  if (updates.length === 0) {
    return getProductContextByKBId(kbId);
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(kbId);

  const stmt = getDB().prepare(`
    UPDATE product_contexts
    SET ${updates.join(', ')}
    WHERE kb_id = ?
  `);
  stmt.run(...values);

  return getProductContextByKBId(kbId);
}

export function deleteProductContext(kbId: number): void {
  const stmt = getDB().prepare('DELETE FROM product_contexts WHERE kb_id = ?');
  stmt.run(kbId);
}
