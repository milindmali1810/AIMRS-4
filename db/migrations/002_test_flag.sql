-- 002_test_flag: separate automated/API test records from live call records.
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
ALTER TABLE call_sessions ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
-- AT-46258 was created by scripts/e2e_dashboard_test.py (summary starts "API test:"), not by a call.
UPDATE tickets SET is_test = true WHERE summary LIKE 'API test:%';
INSERT INTO schema_migrations (version) VALUES ('002_test_flag') ON CONFLICT DO NOTHING;
