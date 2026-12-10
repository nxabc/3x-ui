# 3X-UI Personal Edition v3.12.0

## Source and scope

Official baseline: v3.12.0, commit `0ed4e0355cf1fe94a396d60cb637745a2ded28ec`.
Merged onto the existing personal history without rewriting v3.11.0.
Only the personal privacy/update-channel patches and build/documentation files
are different from this official baseline. Database, Xray core management,
protocols, subscriptions, login/2FA and other features inherit official changes.

Login/dashboard sponsor slots are removed. The sponsor menu and route remain,
with an intentionally empty page. The frontend sponsor hook makes no request.
The compatible list endpoint returns `{"sponsors":[]}`; logo requests return
404 without reading files or fetching any external resource. Official voluntary
donation links elsewhere are preserved.

Panel release checks use `nxabc/3x-ui`, with no upstream fallback. An optional
`XUI_PANEL_GITHUB_TOKEN` must be supplied securely through the service environment;
no token is embedded or forwarded on redirects. Automatic panel installation
is blocked in web/CLI update paths. Xray's official independent update is unchanged.
The fresh installer is pinned to v3.12.0 and refuses existing installations.

## Validation and release

`privacy-build.yml` tests frontend types/components, Go tests/race checks,
sponsor HTTP endpoints in an isolated network namespace, and builds a static
Linux AMD64 panel. It assembles the full package from this same tested panel
and the checksum-verified official v3.12.0 package. Every original `bin/` file
must remain unchanged. Ubuntu installation/systemd/HTTP smoke tests and Debian
13 binary checks run on disposable CI hosts. CI uploads artifacts only; it does
not publish releases or deploy to a VPS. Review the exact CI commit and results
before owner approval to publish. Preserve v3.11.0 for rollback.

Static scanning is not a substitute for runtime/browser network capture.
Full browser HTTPS/2FA, node/protocol/subscription acceptance on a disposable
VM remains an owner acceptance step. Do not claim these tests passed from CI alone.

## Production change and rollback plan (NOT executed)

This artifact upgrades an existing compatible installation; it omits Xray,
sidecars, geodata and service files. It includes the hardened `x-ui.sh` CLI;
replace the installed `/usr/bin/x-ui` with this script during the approved
upgrade as well, otherwise the old CLI could still invoke the official updater.
It is not a fresh installer.

Before any deployment, record panel/Xray versions, binary hashes, service unit
and drop-ins (`systemctl cat x-ui`), environment paths and database type. Locate
all TLS keys/certificates and subscription/config files. Back up `/etc/x-ui`,
the entire `/usr/local/x-ui` tree, CLI and service files, preserving owners and
permissions. For SQLite use a consistent online backup or a stopped-service
copy including WAL handling; for PostgreSQL take and test a `pg_dump` restore.
Store encrypted backups off the server. Verify the backup can be restored.

After explicit owner approval and a maintenance window: verify the downloaded
artifact's hash against an authenticated trusted release record, inspect its
contents and static-link metadata, stop the service, take a final consistent backup, preserve
the old binary and CLI, replace the panel binary and `/usr/bin/x-ui` with the
included hardened CLI (preserving owner and executable permissions), start
and run smoke checks. Do not overwrite certificates, environment, DB or bin/.
No new database migration is introduced by these patches; future upstream
updates may migrate schema and must be tested on a copy first.

Rollback: stop the service; restore the previous binary and associated service/
CLI files. If a migration occurred, restore the matching pre-upgrade database
backup before restarting; never run an older panel on an unverified newer DB.
Restore original certificate/config permissions and verify login/subscriptions.
These steps are a plan only: no VPS has been contacted or changed.

## Maintaining upstream

`origin` is `https://github.com/nxabc/3x-ui.git`; `upstream` is
`https://github.com/MHSanaei/3x-ui.git`. Work on `personal-edition`.
Fetch upstream tags, verify the supplied archive against actual v3.11.0 before
claiming an official baseline, then retain/replay the privacy diff on a branch
based on the verified tag. Do not rewrite a shared branch without agreement.

For each later upstream update, create a temporary integration branch, merge
the selected official tag, resolve privacy changes narrowly, scan sponsor/ad
components and outbound request sites throughout backend/frontend/scripts,
and inspect new domains. Run full upstream tests, privacy guards, build and
isolated runtime acceptance above. Review the final diff for DB/protocol/Xray
changes inherited from upstream. Owner approval is required before publishing;
production deployment is a separate explicitly authorized task.
