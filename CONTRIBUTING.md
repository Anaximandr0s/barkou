# Contributing to Barkou

Thanks for helping. Bug reports from people using the app at the port are as useful as code.

## Reporting a bug or asking for a change

Open an [issue](https://github.com/Anaximandr0s/barkou/issues) with:
- the app version and the phone's Android version,
- what you typed and what amount you expected,
- a screenshot if you can.

If the way shares are split on your boat differs from what the app does, describe how it is done;
that is a useful report too. Security problems go through [SECURITY.md](SECURITY.md), not issues.

## Setting up

Requires JDK 17, the Android SDK (`ANDROID_HOME` set) and Node.js 22.8 or newer.

```sh
git clone https://github.com/Anaximandr0s/barkou.git && cd barkou
npm test                     # unit tests + coverage gate
./gradlew assembleDebug      # APK in app/build/outputs/apk/debug/
```

The screens are in `app/src/main/assets/`. You can open the HTML files in a desktop browser to work on
them, then check on a phone or emulator before opening a pull request.

## Rules for code

- **Calculations go in `core.js`** as pure functions (numbers in, numbers out, no DOM), with tests in
  `tests/core.test.js`. Pages only read inputs, call `core.js` and render.
- **ES5 only** in `app/src/main/assets/` (`var`, `function`, no arrow functions, no `let`/`const`,
  no template strings): the app supports Android 5.0 WebViews.
- **The app text is in French**; code, comments, commits and docs are in English.
- **No new dependency** without a reason in the pull request. The tests use only Node's built-in runner.
- Keep `core.js` coverage at 90% or more for lines, branches and functions. `npm test` fails below that.

## Branches, commits and pull requests

`main` is protected: every change goes through a pull request, and the **Unit tests and coverage** and
**Lint and build APK** checks must pass before merging.

- Branch names: `type/short-description`, for example `feat/export-trips` or `fix/split-rounding`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
  `type(scope): subject` in the imperative, lowercase, no final period, 72 characters max.
  Types: `feat`, `fix`, `refactor`, `test`, `docs`, `ci`, `build`, `chore`, `perf`.
- One logical change per commit; do not mix a refactor with a feature.
- In the pull request, say what changed for the user and how you checked it (test output, screenshots
  from a phone or emulator for UI changes).

## Releases (maintainer)

1. In a pull request, bump `versionCode` and `versionName` in `app/build.gradle.kts` and add a
   `## [X.Y.Z] - YYYY-MM-DD` section to `CHANGELOG.md`.
2. After merging, tag and push: `git tag -a vX.Y.Z -m "Barkou X.Y.Z" && git push origin vX.Y.Z`.
3. The Release workflow checks the tag matches `versionName`, builds the signed APK and publishes the
   release with the changelog section as notes.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
