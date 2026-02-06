// Database schema type definitions

export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string | null;
  created_at: string;
  updated_at: string;
}

export interface KBInstance {
  id: number;
  user_id: number;
  slug: string;
  name: string;
  header_text: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: number;
  kb_id: number;
  title: string;
  category: string | null;
  content: string;
  tags: string | null; // JSON array stored as string
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface Theme {
  id: number;
  kb_id: number;
  theme_name: 'default' | 'dark' | 'ocean' | 'forest';
  primary_color: string;
  secondary_color: string;
  bg_color: string;
  text_color: string;
  font_size: number;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleView {
  id: number;
  article_id: number;
  kb_id: number;
  viewed_at: string;
}

export interface SearchQuery {
  id: number;
  kb_id: number;
  query: string;
  results_count: number | null;
  searched_at: string;
}

export interface TeamMember {
  id: number;
  kb_id: number;
  user_id: number;
  role: 'owner' | 'editor';
  invited_by: number;
  invited_at: string;
}

export interface SlackWorkspace {
  id: number;
  kb_id: number;
  team_id: string;
  team_name: string | null;
  access_token: string;
  bot_user_id: string | null;
  installed_by: number;
  installed_at: string;
}

// Preset theme configurations
export const PRESET_THEMES = {
  default: {
    theme_name: 'default' as const,
    primary_color: '#3B82F6',
    secondary_color: '#10B981',
    bg_color: '#FFFFFF',
    text_color: '#1F2937',
    font_size: 16,
  },
  dark: {
    theme_name: 'dark' as const,
    primary_color: '#60A5FA',
    secondary_color: '#34D399',
    bg_color: '#1F2937',
    text_color: '#F9FAFB',
    font_size: 16,
  },
  ocean: {
    theme_name: 'ocean' as const,
    primary_color: '#0EA5E9',
    secondary_color: '#06B6D4',
    bg_color: '#F0F9FF',
    text_color: '#0C4A6E',
    font_size: 16,
  },
  forest: {
    theme_name: 'forest' as const,
    primary_color: '#10B981',
    secondary_color: '#84CC16',
    bg_color: '#F0FDF4',
    text_color: '#14532D',
    font_size: 16,
  },
} as const;
