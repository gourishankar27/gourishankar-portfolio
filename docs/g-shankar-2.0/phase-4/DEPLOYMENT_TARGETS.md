# Deployment targets

| Selection | Actual routing | Boundary |
| --- | --- | --- |
| Local candidate | 127.0.0.1 port 3402 | Production-style metadata, no external deployment |
| Simulated private review | Loopback port 3500 + version | Ticket gated, anonymous 401, reserved .invalid metadata |
| Simulated beta | Loopback port 3500 + version | Locally readable noindex site, .invalid metadata |
| Protected review | Disabled pending owner enrollment | Unique verified HTTPS preview on a new private project |
| Public beta | Disabled pending separate decision | Independent generated hostname and exact approved digest |

Only the local configuration under the Phase 4 home can supply a real grant. The browser can request a mode or a release ID. It cannot set a project, command, working directory, token, URL, environment string or path. A review grant binds account name, team slug and ID, project ID, name, generated hostname, placeholder and owner attestations. Check all returned project identity fields and protection, no Git link, no command overrides, no unexpected domains, redirects, custom names or pagination, Hobby usage and placeholder status. Reject excluded identity fingerprints. Review URLs require the expected project prefix and team suffix. The owner should also check integration hooks, access groups, inherited variables and recent deployments in the dashboard.

No production hostname is accepted. The existing site's project ID was unavailable. A restricted new project name, provider ID match, independent placeholder, complete domain checks, lack of Git link and exact enrollment protect the boundary. The hosted CLI uses a separate profile, working directory and explicit scope. No automatic project creation. See [guide](PUBLISHING_GUIDE.md) and [beta decision](PHASE_4F_PUBLIC_BETA.md).
