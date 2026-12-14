# Alex

Alex is a free desktop app for Windows, macOS and Linux that helps you apply for jobs: it tailors
your resume and cover letter with AI and, if you want, fills in the application. You always review
and submit it yourself.

**Status: early development.** The app opens and checks itself; the job features are not built yet.
See [the plan](docs/IMPLEMENTATION_PLAN.md).

## Develop

You need Node 22.12 or newer and [pnpm](https://pnpm.io) 10.

```sh
pnpm install
pnpm dev          # run with hot reload
pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check
pnpm build && pnpm test:e2e
pnpm build && pnpm package   # installers for this computer's system, in dist/
```

Builds are not signed yet. On macOS, right-click the app and choose Open the first time.

### Linux

- The AppImage needs `libfuse2`, which newer Ubuntu versions don't include
  (`sudo apt install libfuse2t64`). The `.deb` package doesn't need it.
- On GNOME, tray icons need the AppIndicator extension. KDE shows them as is.

---

Copyright © 2026 Quanhex LLC
