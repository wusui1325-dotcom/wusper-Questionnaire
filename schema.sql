-- Wusper Questionnaire D1 Database Schema

CREATE TABLE IF NOT EXISTS forms (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('poll', 'single', 'multiple', 'input', 'composite')),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  schema_json TEXT NOT NULL,
  show_public_results INTEGER NOT NULL DEFAULT 1,
  max_submissions_per_user INTEGER NOT NULL DEFAULT 1,
  enable_results_link INTEGER NOT NULL DEFAULT 1,
  results_token TEXT,
  expires_at TEXT,
  max_total_responses INTEGER,
  collect_nickname INTEGER NOT NULL DEFAULT 0,
  shuffle_options INTEGER NOT NULL DEFAULT 0,
  thank_you_message TEXT DEFAULT '',
  access_password_hash TEXT,
  is_closed INTEGER NOT NULL DEFAULT 0,
  response_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS responses (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  nickname TEXT DEFAULT '',
  answers_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_responses_form_id ON responses(form_id, created_at DESC);
