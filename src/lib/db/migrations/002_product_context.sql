-- Product Context table for storing KB context
CREATE TABLE IF NOT EXISTS product_contexts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kb_id INTEGER NOT NULL UNIQUE,
  user_id INTEGER NOT NULL,
  product_name TEXT,
  product_description TEXT,
  user_personas TEXT, -- JSON array
  technical_skill_level TEXT,
  primary_use_case TEXT,
  industry TEXT,
  regulatory_requirements TEXT, -- JSON array
  company_size TEXT,
  tone_preference TEXT,
  current_pain_points TEXT, -- JSON array
  biggest_challenge TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  FOREIGN KEY (kb_id) REFERENCES kb_instances(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_product_contexts_kb_id ON product_contexts(kb_id);
CREATE INDEX IF NOT EXISTS idx_product_contexts_user_id ON product_contexts(user_id);
