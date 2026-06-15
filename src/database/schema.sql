-- =========================
-- BUSINESSES
-- =========================
CREATE TABLE IF NOT EXISTS businesses (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- USERS
-- =========================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    business_id UUID REFERENCES businesses(id),
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- CUSTOMERS
-- =========================
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY,
    business_id UUID REFERENCES businesses(id),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- AI PROVIDER KEYS
-- =========================
CREATE TABLE IF NOT EXISTS ai_provider_keys (
    id UUID PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    api_key TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    priority INTEGER DEFAULT 1,
    daily_limit INTEGER DEFAULT 100000,
    current_usage INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- AI CONFIG PER BUSINESS
-- =========================
CREATE TABLE IF NOT EXISTS business_ai_config (
    id UUID PRIMARY KEY,
    business_id UUID REFERENCES businesses(id),
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    temperature NUMERIC(3,2) DEFAULT 0.7,
    max_tokens INTEGER DEFAULT 4000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- USAGE LOGS
-- =========================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID,
    provider VARCHAR(50),
    key_id UUID,
    cost NUMERIC DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- COST LOGS
-- =========================
CREATE TABLE IF NOT EXISTS ai_cost_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID,
    provider TEXT,
    key_id UUID,
    total_tokens INT,
    cost_usd NUMERIC,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- BILLING TABLE (V9 CORE)
-- =========================
CREATE TABLE IF NOT EXISTS ai_billing (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID NOT NULL,
  month VARCHAR(7) NOT NULL, -- YYYY-MM
  total_requests INTEGER DEFAULT 0,
  total_cost NUMERIC DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),

  UNIQUE (business_id, month)
);

-- =========================
-- SUBSCRIPTIONS (V10 SAAS CORE)
-- =========================
CREATE TABLE IF NOT EXISTS ai_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  business_id UUID UNIQUE NOT NULL,
  plan VARCHAR(50) DEFAULT 'free',
  status VARCHAR(50) DEFAULT 'active',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =========================
-- AI JOBS
-- =========================
CREATE TABLE IF NOT EXISTS ai_jobs (
    id UUID PRIMARY KEY,
    business_id UUID NOT NULL,
    provider VARCHAR(50),
    prompt TEXT,
    response TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);