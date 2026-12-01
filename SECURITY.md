# Security policy

## Supported versions

Only the latest release gets security fixes. Older APKs (Tarif Ibn Malek 1.0 to 1.2) are kept on the
releases page for history and will not be updated.

| Version | Supported |
|---------|-----------|
| 1.3.x   | Yes       |
| < 1.3   | No        |

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately on GitHub:
[Security → Report a vulnerability](https://github.com/Anaximandr0s/barkou/security/advisories/new).

Include the app version (shown in Android settings → Apps → Barkou), the Android version, the steps
to reproduce, and what an attacker could do with it. You will get an answer on the advisory, and
credit in the release notes if you want it.

## Scope

Barkou runs offline: it has no Internet permission, no server and no account. The main risks are:

- **Data on the phone**: boat name and saved trips are stored in the app's WebView `localStorage`,
  and copied to `Documents/Barkou/barkou-sauvegarde.json` in shared storage. Apps with access to
  the phone's files can read that copy; this is expected. Anything else that lets another app or a
  web page read or change the trips is in scope.
- **Backup restore and the Android bridge**: the pages call Java through `window.BarkouAndroid`, and
  a restored file is parsed by the app. A backup file that runs script, reaches the bridge, or
  corrupts other trips is in scope.
- **Script injection**: trip, fish and expense names are typed by the user or read from a backup
  file, and shown again in the Historique and Stats pages. A way to run script through them is in scope.
- **Release signing**: APKs on the releases page are signed with one release key
  (SHA-256 `98:AF:F3:41:93:8E:1F:B0:9F:0C:71:BB:7C:7E:A3:F2:8D:AF:21:5A:93:34:92:17:DB:F3:34:C3:85:52:5C:D6`
  from 1.3.0 on). An APK named Barkou with a different signature did not come from this project.
- **Build and CI**: the GitHub Actions workflows and the Gradle build.

Out of scope: a phone that is already rooted or unlocked in someone else's hands, and APKs downloaded
from anywhere other than this repository's releases page.
