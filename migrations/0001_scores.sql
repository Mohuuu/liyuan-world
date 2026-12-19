CREATE TABLE IF NOT EXISTS scores (
  player TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  points INTEGER NOT NULL,
  waves INTEGER NOT NULL,
  profit INTEGER NOT NULL,
  crowns INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_points ON scores(points DESC, code);
CREATE INDEX IF NOT EXISTS idx_waves ON scores(waves DESC, code);
CREATE INDEX IF NOT EXISTS idx_profit ON scores(profit DESC, code);
