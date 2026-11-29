# Changelog

All notable changes to Barkou are listed here. Versions follow [Semantic Versioning](https://semver.org/).
Each release on GitHub has the APK attached.

## [1.3.0] - 2026-11-29

The app is renamed from Tarif Ibn Malek to Barkou and can be used by any boat.

**Install note:** this version is signed with a new permanent key. If an older version is on the phone,
uninstall it once before installing 1.3.0. Saved trips from the old version are lost by the uninstall.
Every later version installs over 1.3.0 and keeps the saved trips.

### Added
- First launch asks for the boat name ("Nom de la barque"); it is shown at the top of every page.
- Tap the boat name in the header to change it.

### Changed
- App name is now Barkou.
- Release APKs are signed with one permanent key, so future updates install without uninstalling.
- Amounts use the same thousands separator on every page.

### Internal
- Calculations moved into one module (`core.js`) with unit tests; the build fails below 90% coverage.
- CI runs tests, Android lint and a build on every pull request; tagging a version publishes the release.

## [1.2.0] - 2026-11-29

### Added
- Animated opening screen with the author credit.

### Changed
- Patron and Bahria shares are always equal: editing one updates the other, and Gazoil takes what is left.
- The field being typed in scrolls above the keyboard.

## [1.1.0] - 2026-11-29

### Added
- **Sortie** page: fish caught (boxes × price per box) minus expenses, split between Patron, Bahria and Gazoil.
- **Historique** page: save trips with a name and date, open them to edit, or delete them.
- Bottom menu to move between Équipage, Sortie and Historique.
- The value of one part can be edited; the total is recomputed.

### Fixed
- The Android back button goes to the previous page instead of closing the app.

## [1.0.0] - 2026-11-29

First version, as Tarif Ibn Malek.

### Added
- Crew share calculator: total amount (DH) ÷ total number of parts gives the value of one part.
- Amount for each share size: ¼, ½, 1, 1¼, 1½, 1¾, 2, 2½, 3 and 5 parts.
- "Gâteau des parts" chart showing the selected share against the whole catch.
- Works offline and remembers the last amount and number of parts.

[1.3.0]: https://github.com/Anaximandr0s/barkou/releases/tag/v1.3.0
[1.2.0]: https://github.com/Anaximandr0s/barkou/releases/tag/v1.2.0
[1.1.0]: https://github.com/Anaximandr0s/barkou/releases/tag/v1.1.0
[1.0.0]: https://github.com/Anaximandr0s/barkou/releases/tag/v1.0.0
