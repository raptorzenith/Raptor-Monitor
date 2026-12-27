# Raptor Monitor

[Français](README.md) · [RAPTOR integration guide](docs/RAPTOR_HUB.md)

Local HTTP and TCP monitoring with a French dashboard, Discord notifications, latency charts and outage simulations. Checks run every 15 seconds. Simulation data stays in the browser.

## Raptor Hub

Partial compatibility with provisional discovery profile 1.0. This independent Windows x64 service requires Node.js 22.13+ with node:sqlite. Hub installation, launch and updates are not available. No npm dependencies.

Verify the ZIP against SHA256SUMS.txt and extract it to a dedicated folder. Stop the old process and back up your data before upgrading. For legacy data beside server.mjs, run node server.mjs --migrate-from "C:\old folder" once before starting. Never copy a live database.

Run node server.mjs --check-health, then node server.mjs and open http://127.0.0.1:8787/. Keep this unauthenticated service local. Use Ctrl+C to stop. Read the version with node server.mjs --version or GET /version. Keep %LOCALAPPDATA%\Raptor\raptor-monitor\data private. It contains your plaintext webhook and history. Remove only program files when uninstalling. Restore the previous version and its matching backup if an upgrade fails.
