DO $$
BEGIN

IF NOT EXISTS (
  SELECT 1 FROM schema_migrations WHERE name = 'rls_init'
) THEN

  -- ENABLE RLS
  ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
  ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
  ALTER TABLE customer_memories ENABLE ROW LEVEL SECURITY;
  ALTER TABLE business_memories ENABLE ROW LEVEL SECURITY;
  ALTER TABLE ai_jobs ENABLE ROW LEVEL SECURITY;

  -- POLICIES (SAFE CREATE)
  CREATE POLICY IF NOT EXISTS customers_isolation
  ON customers
  USING (business_id = current_setting('app.business_id')::uuid);

  INSERT INTO schema_migrations(name)
  VALUES ('rls_init');

END IF;

END $$;
