# Security Notes

This is a local-first single-user desktop application.

- Renderer has `nodeIntegration: false` and `contextIsolation: true`.
- The preload exposes a small allow-listed API only.
- Content Security Policy blocks remote scripts, remote styles, and network connections from the renderer.
- External links are accepted only when they use HTTPS and are opened by the host shell.
- Data is stored as JSON in the current Windows user's Electron application-data directory.
- Backup files are not encrypted. Protect them as you would protect a customer database.
- Do not store passwords, access tokens, payment-card data, or authentication codes.

Report security issues privately to the project owner before public disclosure.
