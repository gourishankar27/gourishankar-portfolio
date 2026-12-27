# SQLite data dictionary

[Version 1 DDL](../../../studio/schema.sql) · [Store](../../../studio/db.ts) · [Validation](../../../studio/model.ts) · [Relationships](../../../studio/graph.ts)

## Location and ownership

The only writable editorial database is %LOCALAPPDATA%\GShankarStudio\studio.sqlite. Set STUDIO_HOME to a separate absolute local folder outside the repository to isolate a rehearsal. Set it consistently for all commands in that shell. Do not put it on a shared drive. Working files include SQLite -wal and -shm, objects, sessions, owner.key, runtime process descriptors and logs. backups, imports, restores and releases each contain private information. migration-source holds the pre-migration inputs on the original machine. Git retains the reviewed public seed and the software. An approved export is a derived read model.

| Relation | Purpose and invariant |
| --- | --- |
| documents | Unique kind and immutable ID. The key joins revisions. rev is working, approved is selectable, prepared identifies the last validated local selection, live represents the imported public baseline. Each non-null pointer must resolve to a revision on this document. |
| revisions | Composite key of document and increasing integer. Timestamp, summary and JSON body. A trigger rejects UPDATE. There is no delete operation in the editor. Snapshots preserve the associations and order as they were when saved. |
| dependencies | Directed edge per source, target and reason with reverse index. Missing targets are reported independently so an incomplete draft can be repaired. |
| project_sections, technologies, project_tech | Normalized anchor order and many-to-many technology index derived from editable projects. |
| withdrawals | Durable disallow list. Older revisions cannot be reapproved on the same key. |
| releases, publications | Candidate ID, timestamp, build status, private JSON manifest, and exact document revisions of accepted builds. A prepared record has no authority to mark the website live. |
| backups | Local verification history, backup ID, creation and check times, byte count. The copy itself is independently verifiable. |
| settings, activity | JSON preferences, latest validation and observation. Ordered local activity with target and time. No visitor event stream. |

## Write path and recovery

The Node SQLite connection enables foreign keys, WAL, FULL synchronization and a four-second busy timeout. Version zero installs schema 1 in a transaction. Other unknown versions fail closed. Initial seeding rechecks that no documents exist within the transaction. A deferred key allows the first revision and its document to be inserted together. Each write checks the base revision under BEGIN IMMEDIATE, validates kind-specific payloads, appends a snapshot and rebuilds relationships. Failed batches roll back. Reload stale tabs after saving a separate copy of any unsaved text. An uploaded object written before a failed transaction can remain unreferenced. Review it before any future garbage collection.

Each revision keeps its nested data in one validated JSON body to restore a complete historical state atomically. Multiple document types reuse the same lifecycle. Direct SQL edits bypass Studio's type and graph validation and are unsupported. Replacing the graph alone cannot change the approved export.

## Migration procedure

1. Run studio:dry-run against original sources. Compare the inventory and hashes with the [baseline](PHASE_3A_FOUNDATION.md). Stop other writers and take a verified backup before changing a populated store.
2. Run studio:reconcile to compare current seed inputs with initial revisions. It reports new and changed source records. Investigate removals by comparing inventories. Apply wanted changes through the editor. Automatic merging is intentionally absent.
3. For a future schema update add a sequential, transaction-tested migration and bump user_version only on success. Validate an isolated restore first, including every revision and derivative. Version 1 is the only shipped schema. Use the previous code with the untouched backup if the rehearsal fails.
4. Follow [recovery](BACKUP_AND_RECOVERY.md) for validated imports. Build against the candidate under its own folder. Never replace a running database file.
