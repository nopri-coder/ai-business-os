CREATE TABLE IF NOT EXISTS usage_quota (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL,
  date DATE NOT NULL,

  requests INT DEFAULT 0,
  tokens BIGINT DEFAULT 0,

  created_at TIMESTAMP DEFAULT NOW(),

  UNIQUE (business_id, date)
);
