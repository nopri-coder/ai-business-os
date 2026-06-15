CREATE TABLE IF NOT EXISTS whatsapp_messages (
id UUID PRIMARY KEY,
business_id UUID NOT NULL,
customer_phone VARCHAR(50) NOT NULL,
message TEXT NOT NULL,
status VARCHAR(50) DEFAULT 'received',
processed_at TIMESTAMP,
created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_status
ON whatsapp_messages(status);

CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_business
ON whatsapp_messages(business_id);

CREATE TABLE IF NOT EXISTS conversations (
id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
business_id UUID NOT NULL,
customer_id UUID NOT NULL,
role VARCHAR(20) NOT NULL,
message TEXT NOT NULL,
created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_customer
ON conversations(business_id, customer_id);

CREATE TABLE IF NOT EXISTS whatsapp_outbox (
id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
business_id UUID NOT NULL,
customer_id UUID,
phone VARCHAR(50) NOT NULL,
message TEXT NOT NULL,
status VARCHAR(50) DEFAULT 'pending',
created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_outbox_status
ON whatsapp_outbox(status);
