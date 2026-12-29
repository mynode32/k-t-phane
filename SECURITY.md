# Security Policy

## Supported Versions

Security fixes are applied to the latest active release line:

| Version | Supported |
| ------- | --------- |
| 0.3.x   | Yes       |
| < 0.3.0 | No        |

## Reporting a Vulnerability

If you discover a security vulnerability in **Kütüphanem** (including Electron IPC / preload isolation issues, SQL injection risks in SQLite queries, updater/OTA integrity verification, or credential handling in optional cloud AI integrations), please report it responsibly:

1. **Do not** open a public GitHub issue for undisclosed vulnerabilities.
2. Use GitHub's **Private Vulnerability Reporting** feature on this repository (`Security` -> `Advisories` -> `Report a vulnerability`).
3. Include:
   - Affected component (`app/src/main`, `app/src/preload`, `app/src/renderer`, `app/src/server`, `importers/`, or updater scripts)
   - Steps to reproduce or proof of concept
   - Impact assessment and suggested remediation, if any

## Security Design Principles

- **Offline-first & zero mandatory telemetry:** Daily reading and local SQLite queries do not require network access.
- **Strict Electron process boundaries:** Renderer code communicates with SQLite and filesystem APIs only through the explicit `contextBridge` preload surface (`app/src/preload/index.ts`).
- **Download integrity:** Library data packs and desktop/OTA releases verify SHA-256 checksums before applying updates.
- **No embedded secrets:** Optional cloud LLM API keys are never hardcoded in the repository; local Ollama is the default AI provider.

We aim to acknowledge reports within **72 hours** and publish fixes promptly once verified.
