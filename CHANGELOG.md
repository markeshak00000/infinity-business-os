# Changelog

## 1.1.1
- Fixed Windows CI build: electron-builder now receives `--publish never`, preventing automatic GitHub publishing attempts and the `GH_TOKEN` failure.
- GitHub Actions uploads the NSIS installer and portable executable as workflow artifacts.
- Explicitly passes `GITHUB_TOKEN` only to the optional GitHub Release step for version tags.


## 1.1.0
- Refined the interface with an INFINITY black, electric-blue, and orange visual identity.
- Improved dashboard hierarchy, cards, tables, navigation, forms, and responsive behavior.
- Added a clear local-data status indicator.
- Preserved a recovery copy when the local database is unreadable or has an unsupported structure.

## 1.0.0
- First source release.
- Arabic offline-first desktop workspace.
- Leads, clients, services, projects, tasks, orders, channels, finance, and opportunities.
- Local persistence, JSON backup/restore, CSV export, and global search.
- Windows NSIS and portable build targets.
