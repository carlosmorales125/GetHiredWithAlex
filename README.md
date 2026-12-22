# Alex

Alex is a free desktop app for Windows, macOS and Linux that helps you apply for jobs: it tailors
your resume and cover letter with AI and, if you want, fills in the application. You always review
and submit it yourself. From Alex 2.0 you can also talk to Alex: Voice mode, off until you turn it
on, understands you on your computer by default and never saves your audio.

**Status: released.** Download Alex from [GetHiredWithAlex.com](https://gethiredwithalex.com) or
this repo's Releases. The [User Agreement](legal/terms.md) and [Privacy Policy](legal/privacy.md)
have had a lawyer's review. See [the plan](docs/IMPLEMENTATION_PLAN.md). Your details and form
filling know the forms of 29 countries so far: the United States, India, Japan, Brazil, Egypt,
Indonesia, Vietnam, Pakistan, Bangladesh, China, Singapore, Russia, Belarus, Kazakhstan,
Kyrgyzstan, Germany, Austria, Switzerland, Liechtenstein, Luxembourg, Belgium, Portugal, Angola,
Mozambique, Cape Verde, Guinea-Bissau, São Tomé and Príncipe, Timor-Leste and Equatorial Guinea.
More countries follow, one release at a time; elsewhere Alex fills less and asks you more.

## Install

Download the installer for your computer from the
[releases page](https://github.com/carlosmorales125/GetHiredWithAlex/releases/latest).
`SHA256SUMS.txt` there lists a checksum for each file, if you want to check your download.

| Computer                       | File                                   |
| ------------------------------ | -------------------------------------- |
| Windows 10 or 11               | `Alex-<version>-win-x64.exe`           |
| Mac with Apple silicon (M1 on) | `Alex-<version>-mac-arm64.dmg`         |
| Mac with an Intel processor    | `Alex-<version>-mac-x64.dmg`           |
| Linux (Ubuntu, Debian, Mint…)  | `Alex-<version>-linux-amd64.deb`       |
| Linux (other distributions)    | `Alex-<version>-linux-x86_64.AppImage` |

Not sure which Mac you have? Open the Apple menu → **About This Mac**: "Chip" means Apple silicon,
"Processor" means Intel.

Alex doesn't need an account, and it doesn't need Node, Python or anything else installed.

### Windows

1. Open the `.exe`. Alex installs for your user only, without asking for an administrator.
2. If Windows says **"Windows protected your PC"**, choose **More info**, then **Run anyway**.
   Windows shows this for apps that aren't signed with a paid certificate yet.

To remove Alex: **Settings → Apps → Installed apps → Alex → Uninstall**.

### macOS

1. Open the `.dmg` and drag **Alex** into **Applications**.
2. Open Alex from Applications. Until Alex is signed by Apple, macOS stops it the first time:
   - Choose **Done** (not "Move to Trash").
   - Open **System Settings → Privacy & Security**, scroll down to the message about Alex, and
     choose **Open Anyway**. Confirm with your password or Touch ID.
   - If macOS instead says Alex **"is damaged and can't be opened"**, open Terminal and run
     `xattr -dr com.apple.quarantine /Applications/Alex.app`, then open Alex again. This removes
     the "downloaded from the internet" mark that macOS checks.
3. Alex asks once to use your **keychain** ("Alex Safe Storage"). Allow it: that is where Alex
   keeps the key that encrypts your data.

To remove Alex: drag it from Applications to the Trash.

### Linux

**Ubuntu, Debian and Mint:** install the `.deb` from a terminal in your Downloads folder:

```sh
sudo apt install ./Alex-<version>-linux-amd64.deb
```

**Other distributions:** make the AppImage executable, then open it:

```sh
chmod +x Alex-<version>-linux-x86_64.AppImage
./Alex-<version>-linux-x86_64.AppImage
```

- The AppImage needs `libfuse2`, which newer Ubuntu versions don't include
  (`sudo apt install libfuse2t64`). The `.deb` package doesn't need it.
- Alex keeps its encryption key in your system's keyring (GNOME Keyring or KWallet). Without one,
  your data stays unencrypted, and **Your details** says so.
- On GNOME, tray icons need the AppIndicator extension. KDE shows them as is.

### Updates

Alex looks for a new version on the releases page when it starts and once a day. You can turn
this off, or check by hand, in **Settings → Updates**. GitHub sees your IP address, as any
website does; nothing about you or your applications is sent.

- **Windows and the AppImage:** Alex downloads the new version and installs it when you restart
  or quit Alex.
- **macOS and the `.deb`:** Alex tells you a new version is out, with a link to the download page.
  Install it over the old one; your data stays. (macOS only accepts updates of apps signed by
  Apple, and a `.deb` needs your administrator password.)

### Your data

Alex keeps everything on your computer:

- **Settings, resumes, jobs and applications:** `%APPDATA%\Alex` on Windows,
  `~/Library/Application Support/Alex` on macOS, `~/.config/Alex` on Linux. Uninstalling Alex
  leaves this folder, in case you install Alex again; delete it to remove your data.
- **Exported resumes and cover letters:** `Documents/Alex`.

## Develop

You need Node 22.12 or newer and [pnpm](https://pnpm.io) 10.

```sh
pnpm install
pnpm voice:fetch  # Voice mode's bundled speech models, before dev, E2E tests or packaging
pnpm dev          # run with hot reload
pnpm lint && pnpm typecheck && pnpm test && pnpm i18n:check
pnpm build && pnpm test:e2e
pnpm build && pnpm package   # installers for this computer's system, in dist/
pnpm build && pnpm package --mac --win --linux   # all three, from a Mac
pnpm icons        # after changing build/icon.svg
pnpm size:check   # after packaging: the app plus every voice model stays under 1.9 GB
```

Local builds are unsigned. A Mac build is signed for this computer only.

Voice mode's speech models aren't in the repository. Run `pnpm voice:fetch` once (and again after
they change) before `pnpm dev`, the end-to-end tests, the opt-in voice live test
(`RUN_LIVE_TESTS=1 npx vitest run tests/live/voice-engine.test.ts`) or packaging; it downloads the
bundled models into `resources/voice/`. `pnpm voice:fetch --all` also fetches the downloadable
ones (Whisper small for languages other than English, and the other voices).
`node scripts/voice/make-fixtures.mjs` writes the spoken test clips in `tests/fixtures/voice/`.

### Release

0. Once, before the first version with Voice mode (2.0.0): publish the voice models release (see
   "The voice models release" below). The Release workflow fails while it is missing.
1. Raise `version` in `package.json` and commit.
2. Tag the commit and push the tag: `git tag v0.2.0 && git push origin v0.2.0`.
3. The **Release** workflow checks the code, builds the installers on Windows, macOS and Linux,
   and uploads them with `SHA256SUMS.txt` to a draft release.
4. Read the draft on GitHub, write the notes, and publish it. Installed copies of Alex only see
   published releases.

#### The voice models release

Every voice model that doesn't ship inside the app (Whisper small for languages other than
English, and the voices for es, fr, de, pt-BR, pt-PT, ru, ur, vi and zh-Hans) downloads from the
GitHub release `voice-models-1` of this repo. Without it, Voice mode can't listen in 17 of Alex's
18 languages.

1. `pnpm voice:fetch --all --assets <folder>` downloads every model from its pinned upstream,
   checks each file's SHA-256, and copies the downloadable ones into `<folder>` under their asset
   names (`<model>__<path>`).
2. `pnpm voice:assets --dir <folder>` checks that the folder holds exactly the files
   `src/shared/voice-models.ts` pins, with the right SHA-256. `pnpm voice:assets` alone lists
   them (name, size, SHA-256).
3. Create the release `voice-models-1` as a **prerelease**, never as the latest release, and
   upload every file. A normal release could become "Latest", and then the Download page would
   show it and update checks would find no installers.

   ```sh
   gh release create voice-models-1 --prerelease --title "Voice models 1" \
     --notes "Speech models for Alex 2.0 and later." <folder>/*
   ```

4. `pnpm voice:assets --check-release` checks the published release (the Release workflow runs
   it too). Then, in a packaged build, choose a language other than English and check that its
   models download and pass their SHA-256.

Signing is optional and turns on when these repository secrets exist (see
`.github/workflows/release.yml` and `electron-builder.config.mjs`):

- **macOS:** `MAC_CERTIFICATE` (a Developer ID Application certificate as a base64 `.p12`),
  `MAC_CERTIFICATE_PASSWORD`, and for notarization an App Store Connect API key:
  `APPLE_API_KEY_P8` (the `.p8` file's text), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`. A signed
  Mac build also installs its own updates.
- **Windows:** Azure Trusted Signing: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`,
  `AZURE_CLIENT_SECRET`, `AZURE_SIGNING_ENDPOINT`, `AZURE_SIGNING_ACCOUNT`,
  `AZURE_CERTIFICATE_PROFILE`.

### Website

The site is an [Astro](https://astro.build) project in `site/`, in all 18 languages, with the
legal texts read from `legal/` (the same files the app shows).

```sh
pnpm site:dev     # run it locally
pnpm site:check   # build with test data, check texts, links, axe, 200% text, Lighthouse
pnpm blog:translate <slug> --model <id>   # translate an English post (see CLAUDE.md)
```

The **Site** workflow checks, builds and deploys it to Cloudflare Pages when a release is
published, or by hand. It needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (secrets), and
`SITE_TURNSTILE_SITE_KEY` (a variable).

### Email sign-up

The optional email sign-up goes to a Cloudflare Worker in `worker/` (D1 database, Turnstile, a
rate limit); see [worker/README.md](worker/README.md) to create it. No email is sent yet.

### Still to set up

- The voice models release `voice-models-1`, as a prerelease (see "The voice models release"
  above), before Alex 2.0.0 is tagged.
- Stripe Payment Links for "Support Alex": `SUPPORT_LINKS` in `src/shared/support.ts`. Until
  then Alex and the site say tips open soon.
- The Turnstile site key (`SITE_TURNSTILE_SITE_KEY`) and the D1 database id in
  `worker/wrangler.toml`.
- The domain, the Cloudflare Pages project `gethiredwithalex`, and `api.gethiredwithalex.com` for
  the Worker.

## License

Alex is free software under the [GNU Affero General Public License v3.0](LICENSE). Anyone may use,
study, change and share it; changed versions that are shared or offered over a network must be
under the same license, with their source.

---

Copyright © 2026 Quanhex LLC
