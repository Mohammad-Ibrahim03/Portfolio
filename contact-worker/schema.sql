CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER NOT NULL DEFAULT (unixepoch()),body TEXT NOT NULL,network TEXT NOT NULL,fingerprint TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS recent ON requests(created);
CREATE INDEX IF NOT EXISTS sender ON requests(network,created);
CREATE INDEX IF NOT EXISTS duplicates ON requests(fingerprint,created);