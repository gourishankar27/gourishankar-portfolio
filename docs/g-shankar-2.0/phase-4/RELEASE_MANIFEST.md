# Private release manifest

Find releases under %LOCALAPPDATA%\GShankarStudioPhase4\releases\<UUID>. Each has an upload folder, isolated site, build log and manifest.json. Use Studio to inspect. Never deploy the parent folder.

| Fields | Purpose |
| --- | --- |
| schema, id, version, created, commit | Schema 2, UUID, local sequence, creation time and Git checkpoint |
| revision, rows, edges, changes, featured | Approved snapshot digest, sorted revision references, relationships, delta and homepage order |
| routes, assets, unused, withdrawals | Public inventory, withheld unused paths and privacy history |
| flags, target | SITE_URL, private and beta modes, exact provider, environment, owner team, project and host |
| upload, build, size | Relative file maps with SHA-256 and byte size, total source bytes |
| warnings, checks | Local review warnings and scanned file count |
| digest | SHA-256 over the serialized manifest excluding this field |

The validated SQLite row, private manifest, current upload and indexed build must agree. Signoffs bind ID and digest. A hash detects drift under the local trust model. Protect the Windows account and disk against unauthorized writes. Job rows track the operation, request, attempt, previous selection, PID, receipt, state, update time, verifier and URL. The public release-id.txt is an opaque identifier only. Never publish the private manifest or QA evidence.
