<div align="center">

<img src="icon-512.png" width="96" alt="Barkou icon">

# Barkou

**Share a sardine boat's catch between the crew, in seconds, on any Android phone.**

[![CI](https://github.com/Anaximandr0s/barkou/actions/workflows/ci.yml/badge.svg)](https://github.com/Anaximandr0s/barkou/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/Anaximandr0s/barkou)](https://github.com/Anaximandr0s/barkou/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
![Android 5.0+](https://img.shields.io/badge/Android-5.0%2B-3DDC84)

[**Download the APK**](https://github.com/Anaximandr0s/barkou/releases/latest) · [Changelog](CHANGELOG.md)

<img src="docs/images/demo.gif" width="300" alt="Demo: enter the boat name and the crew shares, a trip with amara boxes, add an expense from the suggestions, save the trip, then see the stats and the trips where Taxe was paid">

</div>

## Why

On the sardine boats of Safi, Morocco, the money from each trip is shared with the *part* system:
the catch is sold, expenses are taken out, and what is left is split between the owner (*Patron*),
the fishermen (*Bahria*) and fuel (*Gazoil*). The crew's share is then divided by parts: a sailor
can earn ¼, ½, 1, 1½… up to 5 parts depending on their role on board.

This is worked out at the port after the trip, and every sailor wants to see how their amount was found.

Barkou does that calculation on the phone, offline, in French, with large numbers and a chart
that shows each share. It is used today by fishing boats in Safi.

## Screenshots

| Crew shares | Trip with amara | Saved trips | Stats | Income per fish |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/images/equipage.png" width="160" alt="Crew page with total and number of parts"> | <img src="docs/images/sortie.png" width="160" alt="Trip page: Sardine line with 120 boxes, 20 amara, shown with and without amara"> | <img src="docs/images/historique.png" width="160" alt="Saved trips, with the amara boxes noted under the fish total"> | <img src="docs/images/stats.png" width="160" alt="Stats page: totals for the last month and spending by expense type"> | <img src="docs/images/stats-poissons.png" width="160" alt="Stats page: income and paid boxes per fish type"> |

| First launch | Parts cake | One expense | Name suggestions | Backup |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/images/welcome.png" width="160" alt="Welcome screen asking for the boat name, with a restore option"> | <img src="docs/images/parts.png" width="160" alt="Parts cake chart and amount per sailor"> | <img src="docs/images/depense.png" width="160" alt="Detail of the Taxe expense: total, count and the trips it was paid on"> | <img src="docs/images/suggestions.png" width="160" alt="Typing gasoil suggests the existing name Gazoil"> | <img src="docs/images/sauvegarde.png" width="160" alt="Backup card in Historique with share and restore buttons"> |

## Features

- **Boat name**: asked on first launch and shown at the top of every page. Tap it to change it.
- **Équipage (crew)**: enter the total amount and the number of parts; get the value of one part and
  the amount for ¼, ½, 1, 1¼, 1½, 1¾, 2, 2½, 3 and 5 parts. The value of one part can also be typed
  directly, and the total follows.
- **Gâteau des parts**: a ring chart with one slice per part, highlighting the selected share.
- **Sortie (trip)**: fish (boxes × price per box) minus expenses gives the amount to share between
  Patron, Bahria and Gazoil. Each fish line has an **Amara** field: boxes used to fill up the other
  boxes, which are not paid. 300 boxes with 60 amara at 200 DH are worth (300 − 60) × 200 = 48 000 DH;
  the line shows the amount with amara and, smaller, without amara. Patron and Bahria always get the same amount; edit any of the three and
  the others adjust.
- **Historique**: save a trip with a name and date, reopen it to edit, or delete it. A trip with amara
  shows the number of amara boxes and the amount without amara under its fish total.
- **Stats**: for the last month, 6 months, year or all time, the fish sold, expenses, amount shared
  and Patron / Bahria / Gazoil totals; spending per expense type (Gazoil, Taxe, Glace…) and income
  per fish type. Stats count only the amount with amara and the paid boxes. Tap a type to see every trip it was entered in, then tap a trip to open it.
- **Name suggestions**: expense and fish names already used appear as buttons while typing, and a
  close spelling ("gasoil") is offered as the known one ("Gazoil"). Names differing only by case,
  accents or a final s count as one type, and a type can be renamed in all trips to merge two
  spellings.
- **Backup**: every save also writes `Documents/Barkou/barkou-sauvegarde.json`, which Android keeps
  when the app is uninstalled. After reinstalling, "Restaurer mes données" (on the welcome screen or
  in Historique) reads it back. The file can also be sent with WhatsApp, Drive or any app from the
  share sheet. No account and no Internet.
- Works with no Internet connection. Data stays on the phone. On Android 6 to 9 the app asks once
  for storage access, to write the backup file.

The interface is in French, the language used for this work at the port.

## Install

1. On the phone, open the [latest release](https://github.com/Anaximandr0s/barkou/releases/latest) and download `Barkou-vX.Y.Z.apk`.
2. Open the file and allow "install from unknown sources" if Android asks.

Updating from 1.3.0 or later: install the new APK over the old one; saved trips are kept.
Updating from Tarif Ibn Malek (1.2 or older): uninstall the old app first. See the
[1.3.0 notes](CHANGELOG.md#130---2026-11-29).

## Build from source

Requires JDK 17, the Android SDK (`ANDROID_HOME` set) and Node.js 22.8 or newer for the tests.

```sh
git clone https://github.com/Anaximandr0s/barkou.git && cd barkou
npm test                     # unit tests + coverage
./gradlew assembleDebug      # APK in app/build/outputs/apk/debug/
```

## How it works

Barkou is a small native Android app (one Java `Activity`) that shows a local web interface in a
`WebView`. The screens are plain HTML, CSS and JavaScript in `app/src/main/assets/`, loaded from the
APK, so nothing is downloaded at run time.

```
app/src/main/assets/
  core.js         calculations: parsing, money formatting, crew shares, trip split, sorting,
                  grouping expenses by name, stats periods, backup parsing and merging
  boat.js         first-launch boat name screen and header title
  suggest.js      buttons with names already used, under a text field
  backup.js       saves, shares and restores the backup through the Android bridge
  index.html      Équipage page (crew shares and parts cake)
  depenses.html   Sortie page (fish, expenses, Patron / Bahria / Gazoil)
  historique.html Historique page (saved trips, backup)
  stats.html      Stats page (totals per period, per expense and fish type)
app/src/main/java/.../MainActivity.java   WebView host, back button, bridge for backup.js
app/src/main/java/.../BackupFile.java     writes Documents/Barkou/barkou-sauvegarde.json
app/src/main/java/.../BackupProvider.java lends the file to the app chosen in the share sheet
tests/core.test.js                        unit tests for core.js
```

All money logic lives in `core.js` as pure functions with no access to the page, so it can be tested
in Node and reused by every page. The pages only read inputs, call `core.js`, and render.
Data (boat name, last inputs, draft trip, saved trips) is kept in the WebView's `localStorage`.

Android deletes `localStorage` with the app, so each change to the saved trips is also written to a
file in the shared Documents folder: through `MediaStore` on Android 10+, and as a plain file on
older versions. A reinstalled app cannot read a file created by its previous install, so restoring
uses the system file picker; the picked file then receives the later copies. Restoring adds the
trips missing from the phone and never removes or overwrites one.

Why a WebView instead of native views: the app needs no device APIs, and HTML/SVG keeps the layout and
the chart simple to change. The JavaScript is written in ES5 so it runs on the WebView of Android 5.0,
the oldest version the app supports.

## Tests and CI

```sh
npm test
```

Unit tests use Node's built-in test runner and coverage tool, so there are no npm dependencies.
They cover share values (for example 11 000 DH over 61 parts gives 180,33 DH per part), the
Patron / Bahria / Gazoil split, amara boxes ((300 − 60) × 200 DH = 48 000 DH), French number parsing
and formatting, trip sorting, grouping of expense names ("Taxe", "taxes" and "TAXE" are one type),
stats periods, and reading and merging backups.
Measured coverage of `core.js`: 99% of lines, 98% of branches, 100% of functions. The run fails below 90%.

GitHub Actions:
- **CI** (every pull request and push to `main`): unit tests with the coverage gate, Android lint,
  and a debug APK build.
- **Release** (on a `vX.Y.Z` tag): runs the tests, checks the tag matches `versionName`, builds an APK
  signed with the release key from repository secrets, and publishes a GitHub release with the
  matching section of `CHANGELOG.md`.

To sign a release build locally, set `BARKOU_KEYSTORE`, `BARKOU_KEYSTORE_PASSWORD`,
`BARKOU_KEY_ALIAS` and `BARKOU_KEY_PASSWORD`. Without them the release APK is left unsigned.

## Limits

- The page code (DOM wiring in the HTML files) and the Java host are not covered by automated tests;
  they are checked by hand on Android 10 and 14 emulators.
- The backup is a file on the same phone. If the phone is lost, only a copy sent with "Envoyer une
  copie" survives. Deleting the file from Documents/Barkou deletes the backup.
- The backup file is plain JSON in shared storage: apps allowed to read the phone's files can read it.
- After a reinstall, restoring needs one tap and the choice of the file; it is not automatic.
- The share sizes (¼ to 5 parts) and the three-way Patron / Bahria / Gazoil split follow the practice
  of the boats it was built with; other ports may share differently.
- Not published on Google Play; installed from the APK.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Mohamed Doukkani
