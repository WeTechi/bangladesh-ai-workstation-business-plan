-- SQLite schema for the local MVP.
-- The dashboard works entirely without this: assumptions live in the browser.
-- The database exists so a working set can be shared between machines and so a
-- future multi-user version has somewhere to grow into.
--
-- PostgreSQL migration: see docs/09-deployment.md. The only dialect-specific
-- pieces are INTEGER PRIMARY KEY AUTOINCREMENT (use BIGSERIAL) and the
-- CURRENT_TIMESTAMP default (identical in PostgreSQL).

CREATE TABLE IF NOT EXISTS assumption_set (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL UNIQUE,
  payload     TEXT    NOT NULL,           -- JSON: Record<ScenarioId, Assumptions>
  created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  action      TEXT    NOT NULL,
  detail      TEXT,
  created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log (created_at);
