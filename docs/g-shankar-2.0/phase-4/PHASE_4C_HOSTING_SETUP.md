# 4C · Owner-managed hosting

The owner excluded the previously connected Vercel account and elected to perform all remote setup. The target project, owner account, team, quotas and URLs are **unverified**. No hosted resources were created. No login was attempted on the replacement account. No secret or provider project link is needed to run the portfolio.

Follow the [one-time Windows setup](PUBLISHING_GUIDE.md) in order. The local CLI version is pinned to 69.10.0 under the Studio tools directory. If rebuilding on a fresh machine, use Node 24 and the following PowerShell command in a new window. The tools installation is separate from both the project source and the public lockfile.

```powershell
npm.cmd install --prefix "$env:LOCALAPPDATA\GShankarStudioPhase4\tools" --save-exact vercel@69.10.0
```

The selected [Hobby plan](https://vercel.com/docs/plans/hobby) must meet eligibility, cost and shared capacity checks first. Use the [CLI project command](https://vercel.com/docs/cli/project) and [deployment protection](https://vercel.com/docs/deployment-protection) only for the new project. First upload an inert page. Validate the stable and unique addresses before any content. Subsequent private previews use individual URLs.

If login expires, use the separate profile login in step 2. If CLI output, profile layout or provider identifiers differ, stop at the failing check and update the adapter against a sanitized response. Never paste tokens in Studio. Never disable protection to fix an authentication failure. [Cost assessment](ZERO_COST_VERIFICATION.md).
