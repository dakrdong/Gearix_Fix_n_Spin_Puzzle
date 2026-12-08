-- Gearix shared user levels (Cloudflare D1). Apply: npx wrangler d1 execute gearix-levels --remote --file=server/schema.sql
CREATE TABLE IF NOT EXISTS levels (
  key TEXT PRIMARY KEY,          -- sha-256 of the share code (16 hex)
  code TEXT NOT NULL,            -- G1.… share code, the level itself
  title TEXT NOT NULL DEFAULT '',
  flag TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL,
  created INTEGER NOT NULL,
  plays INTEGER NOT NULL DEFAULT 0,
  hearts INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0  -- set 1 by hand to take a level down
);
CREATE INDEX IF NOT EXISTS levels_created ON levels(created);
CREATE INDEX IF NOT EXISTS levels_plays ON levels(plays);
CREATE INDEX IF NOT EXISTS levels_hearts ON levels(hearts);
CREATE INDEX IF NOT EXISTS levels_device ON levels(device, created);

-- One counted play per device, level and day; rows older than 2 days are pruned.
CREATE TABLE IF NOT EXISTS plays (
  key TEXT NOT NULL,
  device TEXT NOT NULL,
  day INTEGER NOT NULL,
  time INTEGER NOT NULL,
  PRIMARY KEY (key, device, day)
);
CREATE INDEX IF NOT EXISTS plays_time ON plays(time);

CREATE TABLE IF NOT EXISTS hearts (
  key TEXT NOT NULL,
  device TEXT NOT NULL,
  PRIMARY KEY (key, device)
);

-- Analytics (POST /events). Devices are anonymous game-made ids; country comes from Cloudflare, no IP is stored.
CREATE TABLE IF NOT EXISTS devices (
  device TEXT PRIMARY KEY,
  first_seen INTEGER NOT NULL,   -- cohort day for retention
  last_seen INTEGER NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  sessions INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  device TEXT NOT NULL,
  started INTEGER NOT NULL,
  last INTEGER NOT NULL,         -- last ping
  active INTEGER NOT NULL DEFAULT 0,  -- foreground ms
  country TEXT NOT NULL DEFAULT '',
  store TEXT NOT NULL DEFAULT '', -- itchio / nekoland / onestore / appintoss / web
  os TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  mobile INTEGER NOT NULL DEFAULT 0,
  screen TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL DEFAULT '',
  tz TEXT NOT NULL DEFAULT '',
  embedded INTEGER NOT NULL DEFAULT 0  -- running inside a store iframe
);
CREATE INDEX IF NOT EXISTS sessions_device ON sessions(device, started);
CREATE INDEX IF NOT EXISTS sessions_started ON sessions(started);

-- One row per level attempt: ref = c:<campaign id> | i:<difficulty>:<number> | s:<shared key> | u:<local level id>
CREATE TABLE IF NOT EXISTS runs (
  session TEXT NOT NULL,
  device TEXT NOT NULL,
  at INTEGER NOT NULL,
  ref TEXT NOT NULL,
  kind TEXT NOT NULL,            -- campaign / infinite / user
  ms INTEGER NOT NULL,           -- play time in the level (pauses excluded)
  moves INTEGER NOT NULL,        -- gear placements / size changes
  fake INTEGER NOT NULL,         -- fake-pin hints used this attempt
  gear INTEGER NOT NULL,         -- gear-reveal hints used this attempt
  cleared INTEGER NOT NULL       -- 1 cleared in this attempt, 0 left
);
CREATE INDEX IF NOT EXISTS runs_ref ON runs(ref);
CREATE INDEX IF NOT EXISTS runs_device ON runs(device, at);

-- ONE store gem purchases, verified with the ONE store server API. device = developerPayload (anonymous game id).
CREATE TABLE IF NOT EXISTS onestore_purchases (
  purchase_id TEXT PRIMARY KEY,
  device TEXT NOT NULL,
  product TEXT NOT NULL,
  token TEXT NOT NULL,
  market TEXT NOT NULL,          -- MKT_ONE / MKT_GLB
  consumed INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS onestore_purchases_device ON onestore_purchases(device);
