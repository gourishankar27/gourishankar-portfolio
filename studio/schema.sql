CREATE TABLE documents(
 key TEXT PRIMARY KEY, kind TEXT NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','review','approved','archived','withdrawn')),
 live INTEGER, approved INTEGER, prepared INTEGER, UNIQUE(kind,id),
 FOREIGN KEY(key,rev) REFERENCES revisions(key,rev) DEFERRABLE INITIALLY DEFERRED,
 FOREIGN KEY(key,approved) REFERENCES revisions(key,rev),
 FOREIGN KEY(key,live) REFERENCES revisions(key,rev),
 FOREIGN KEY(key,prepared) REFERENCES revisions(key,rev)
) STRICT;
CREATE TABLE revisions(key TEXT REFERENCES documents,rev INTEGER,updated TEXT NOT NULL,
 summary TEXT NOT NULL,body TEXT NOT NULL CHECK(json_valid(body)),PRIMARY KEY(key,rev)) STRICT;
CREATE TRIGGER immutable BEFORE UPDATE ON revisions BEGIN SELECT RAISE(ABORT,'immutable revision'); END;
CREATE TABLE dependencies(source TEXT REFERENCES documents,target TEXT REFERENCES documents,
 reason TEXT NOT NULL,PRIMARY KEY(source,target,reason)) STRICT;
CREATE INDEX used_by ON dependencies(target);
CREATE TABLE project_sections(project TEXT REFERENCES documents,anchor TEXT,position INTEGER,
 PRIMARY KEY(project,anchor)) STRICT;
CREATE TABLE technologies(name TEXT PRIMARY KEY) STRICT;
CREATE TABLE project_tech(project TEXT REFERENCES documents,tech TEXT REFERENCES technologies,
 PRIMARY KEY(project,tech)) STRICT;
CREATE TABLE releases(id TEXT PRIMARY KEY,created TEXT,status TEXT,manifest TEXT CHECK(json_valid(manifest))) STRICT;
CREATE TABLE publications(release TEXT REFERENCES releases,key TEXT,rev INTEGER,
 FOREIGN KEY(key,rev) REFERENCES revisions(key,rev),PRIMARY KEY(release,key)) STRICT;
CREATE TABLE withdrawals(key TEXT PRIMARY KEY REFERENCES documents,updated TEXT) STRICT;
CREATE TABLE backups(id TEXT PRIMARY KEY,created TEXT,verified TEXT,size INTEGER) STRICT;
CREATE TABLE settings(name TEXT PRIMARY KEY,value TEXT CHECK(json_valid(value))) STRICT;
CREATE TABLE activity(sequence INTEGER PRIMARY KEY,action TEXT,key TEXT,updated TEXT) STRICT;
PRAGMA user_version=1;
