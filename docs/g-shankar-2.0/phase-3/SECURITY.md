# Local security boundary

Studio is designed for one trusted Windows user. The owner account, operating system, installed binaries, local browser extensions, other localhost services, backup device and directory permissions are inside the trust boundary. A process running as the same Windows user can read the database and key. Do not expose either listener over a LAN, tunnel, port forward or shared remote session.

## Access

- [Server](../../../studio/server.ts) binds IPv4 loopback. [Request guard](../../../studio/auth.ts) restricts peer, exact localhost or 127.0.0.1 Host including port, same-origin API fetches and write requests. Writes require POST, the matching Origin, JSON content type and a custom X-Studio header. No public cross-origin API is enabled. Service control checks a separate random nonce. A page shell alone grants no access to records.
- A randomly generated 32-byte owner key resides only in owner.key in the data directory. Unlock in Studio before opening Preview with the same hostname and browser profile. Ten failed attempts per minute trigger a temporary block. Lock Studio after use. A lock invalidates the shared session record. Close private tabs to remove already-rendered data.
- A random session token uses an HttpOnly SameSite=Strict cookie scoped to /api/ for eight hours. The two servers share hashed session filenames with expiry times. This is plain loopback HTTP. Cookies are host-scoped across ports. Avoid unrelated, untrusted local HTTP services on the same host. No claim of isolation from local malware or another process with filesystem access.
- Restrict the data and QA directories to the Windows owner. Inspect inherited permissions in Properties → Security before using a shared machine. Do not sync these folders. For key replacement, stop both services, move owner.key and sessions together into a separate protected quarantine outside the data root, then restart. Reauthenticate with the newly created key. Never send a key or passphrase in chat, command arguments or screenshots.

## Input and output

Responses set private no-store, noindex, nosniff, no-referrer and a restricted CSP. Preview framing is limited to Studio. The server generates storage paths from known roots, hashes or validated IDs, rejects traversal and linked child paths, and checks object hashes. The 36 MiB request cap includes JSON and base64. New files are limited to 25 MiB. CSV and JSON inputs are limited to 5,000,000 bytes. Consult [file handling](../../../studio/files.ts) for exact checks.

Raster images have a 40 megapixel decode limit, are oriented and resized to fit 2,200 pixels, and get a metadata-stripped WebP copy. Existing repository SVG assets are trusted. New SVG, HTML and executable inputs are outside the upload allowlist. PDF parsing checks magic, end marker, 1–500 pages and common action names. MP4 and self-contained GLB checks inspect containers only. These checks cannot detect every active file, exploit or personal detail. Only import trusted materials. Check rights and contents of all PDFs and binary attachments manually. Use the restricted Markdown renderer and typed configuration blocks. There is no script editor.

An independent public build contains no owner routes, object directory, database, backup, authoring connector or source credentials. The [release gate](PUBLISHING_WORKFLOW.md) uses approved snapshots and a second scan. Marker tests cannot detect arbitrary secrets pasted into approved content or steganographic data. Inspect the candidate manually. Keep manifests, logs, file listings, migration inputs and the review gallery private.

## Verification and residual risk

[Owner tests](../../../tests/owner.test.ts), media tests, Markdown fixtures, canary injection, three browser engines and post-logout 403 checks ran locally. No external penetration test, malware scan or Windows ACL audit is claimed. No hosted login exists. A future remote editor requires an independent security review and owner authorization. The optional Ollama integration must use the isolated loopback process described [here](PHASE_3F_AI_SEO.md). The pre-existing wildcard listener on 11434 was left unchanged.

Design references include [OWASP CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and [file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
