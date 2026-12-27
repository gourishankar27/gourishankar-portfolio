CREATE TABLE IF NOT EXISTS signoffs (
 release TEXT PRIMARY KEY REFERENCES releases(id), digest TEXT NOT NULL, reviewed TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS jobs (
 id TEXT PRIMARY KEY, request TEXT UNIQUE NOT NULL, release TEXT REFERENCES releases(id),
 operation TEXT NOT NULL, target TEXT NOT NULL, state TEXT NOT NULL, detail TEXT NOT NULL,
 started TEXT NOT NULL, updated TEXT NOT NULL, pid INTEGER NOT NULL,
 deployment TEXT, url TEXT, verified TEXT, previous TEXT, attempt TEXT
) STRICT;
CREATE UNIQUE INDEX IF NOT EXISTS single_publication ON jobs((1))
 WHERE state IN ('Preparing','Validating','Uploading','Building','Verifying','Rollback requested','Reconciling');
CREATE TABLE IF NOT EXISTS channels (
 target TEXT PRIMARY KEY, job TEXT NOT NULL REFERENCES jobs(id)
) STRICT;
PRAGMA user_version=2;
