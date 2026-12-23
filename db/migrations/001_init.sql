-- 001_init: Airtel support ticket store (Neon Postgres)
-- Source of truth for a ticket = the original Mesa/Airtel raise_ticket response (api_response), stored unmodified.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id bigserial PRIMARY KEY,
  mobile text NOT NULL UNIQUE CHECK (mobile ~ '^[0-9]{10}$'),
  name text,                         -- only when verified/returned by the API
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS call_sessions (
  id bigserial PRIMARY KEY,
  bolna_execution_id text NOT NULL UNIQUE,  -- idempotency key for webhook events
  agent_id text,
  status text,
  termination_reason text,
  duration_s numeric,
  summary text,                       -- Bolna-generated; NOT proof of any ticket
  transcript text,
  started_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  raw jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS tickets (
  id bigserial PRIMARY KEY,
  ticket_id text NOT NULL UNIQUE,     -- from the API response; idempotency key
  source text NOT NULL DEFAULT 'mesa_api' CHECK (source IN ('mesa_api', 'demo')),
  customer_id bigint REFERENCES customers(id),
  mobile text NOT NULL CHECK (mobile ~ '^[0-9]{10}$'),
  issue text NOT NULL CHECK (issue IN ('no_internet','slow_speed','no_signal','billing','other')),
  priority text NOT NULL CHECK (priority IN ('P1','P2','P3')),
  sla text,
  summary text,
  api_message text,
  api_request jsonb NOT NULL,         -- what was sent to the Airtel API (immutable)
  api_response jsonb NOT NULL,        -- what the Airtel API returned (immutable)
  api_latency_ms integer,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','escalated')),
  call_session_id bigint REFERENCES call_sessions(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  status_updated_at timestamptz
);
CREATE INDEX IF NOT EXISTS tickets_status_idx ON tickets (status);
CREATE INDEX IF NOT EXISTS tickets_priority_idx ON tickets (priority);
CREATE INDEX IF NOT EXISTS tickets_created_idx ON tickets (created_at DESC);
CREATE INDEX IF NOT EXISTS tickets_mobile_idx ON tickets (mobile);

CREATE TABLE IF NOT EXISTS ticket_status_history (
  id bigserial PRIMARY KEY,
  ticket_pk bigint NOT NULL REFERENCES tickets(id),
  from_status text,
  to_status text NOT NULL,
  changed_by text NOT NULL,
  note text,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ticket_notes (
  id bigserial PRIMARY KEY,
  ticket_pk bigint NOT NULL REFERENCES tickets(id),
  author text NOT NULL,
  body text NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_events (
  id bigserial PRIMARY KEY,
  event_type text NOT NULL,
  actor text NOT NULL,
  ticket_id text,
  detail jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_events (created_at DESC);

-- The original Airtel API data can never be modified.
CREATE OR REPLACE FUNCTION tickets_protect_api_data() RETURNS trigger AS $$
BEGIN
  IF NEW.api_response IS DISTINCT FROM OLD.api_response
     OR NEW.api_request IS DISTINCT FROM OLD.api_request
     OR NEW.ticket_id IS DISTINCT FROM OLD.ticket_id
     OR NEW.mobile IS DISTINCT FROM OLD.mobile
     OR NEW.issue IS DISTINCT FROM OLD.issue
     OR NEW.priority IS DISTINCT FROM OLD.priority
     OR NEW.sla IS DISTINCT FROM OLD.sla THEN
    RAISE EXCEPTION 'original Airtel API ticket data is immutable';
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tickets_protect_api_data_trg ON tickets;
CREATE TRIGGER tickets_protect_api_data_trg BEFORE UPDATE ON tickets
  FOR EACH ROW EXECUTE FUNCTION tickets_protect_api_data();

INSERT INTO schema_migrations (version) VALUES ('001_init') ON CONFLICT DO NOTHING;
