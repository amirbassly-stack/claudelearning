export interface Article {
  id: number;
  kb_id: number;
  title: string;
  category: string | null;
  content: string;
  tags: string[]; // Parsed from JSON string
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface ArticleDTO {
  id: number;
  kb_id: number;
  title: string;
  category: string | null;
  content: string;
  tags: string | null; // JSON string from database
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface CreateArticleRequest {
  title: string;
  category?: string;
  content: string;
  tags?: string[];
}

export interface UpdateArticleRequest {
  title?: string;
  category?: string;
  content?: string;
  tags?: string[];
}

export interface ArticleListResponse {
  articles: Article[];
  total: number;
}

export interface SearchArticlesRequest {
  query: string;
  category?: string;
}

export interface CSVArticle {
  title: string;
  category?: string;
  content: string;
  tags?: string; // Comma-separated string from CSV
}

// Helper to parse article from database DTO
export function parseArticle(dto: ArticleDTO): Article {
  return {
    ...dto,
    tags: dto.tags ? JSON.parse(dto.tags) : [],
  };
}

// Helper to parse multiple articles
export function parseArticles(dtos: ArticleDTO[]): Article[] {
  return dtos.map(parseArticle);
}
