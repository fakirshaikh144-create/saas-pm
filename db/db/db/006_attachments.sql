CREATE TABLE attachments (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  task_id       INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id       INTEGER NOT NULL REFERENCES users(id),
  original_name TEXT NOT NULL,   -- the user's filename
  stored_name   TEXT NOT NULL,   -- our safe random name
  size          INTEGER NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);