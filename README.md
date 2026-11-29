# TARIF IBN MALEK

Android app for sharing sardine-fishing earnings between the crew.
Enter the **total amount (DH)** and the **total number of parts**, and the app shows what each sailor gets:
¼, ½, 1, 1¼, 1½, 1¾, 2, 2½, 3 and 5 parts, plus the "gâteau des parts" (parts cake).

A bottom menu has three pages:
- **Équipage**: the crew share calculator above. The value of one part can be edited; the total follows.
- **Sortie**: fish (boxes × price per box) minus expenses gives what is left, split in three between
  Patron, Bahria (the fishermen) and Gazoil. Each of the three can be edited; the other two share the rest.
- **Historique**: saved trips, each with a name or date. Open one to view or edit it, or delete it.

- Works **offline** (no Internet permission).
- Remembers the last amount and number of parts.
- Android 5.0 and newer.

## Project layout

```
app/src/main/assets/               ← the app screens: index.html, depenses.html, historique.html, nav.css
app/src/main/java/.../MainActivity.java
app/src/main/res/                   ← sardine icon, colours, name
.github/workflows/build-apk.yml     ← builds the APK on GitHub automatically
```

## Option A — Get the APK with GitHub (no install needed)

1. Create a free account on github.com and a new **empty** repository (for example `TarifIbnMalek`).
2. Upload all the files of this folder (keep the folders, including `.github`), or with git:
   ```
   git init
   git add .
   git commit -m "Tarif Ibn Malek"
   git branch -M main
   git remote add origin https://github.com/<your-name>/TarifIbnMalek.git
   git push -u origin main
   ```
3. Open the **Actions** tab in the repository. The "Construire l'APK" job starts by itself (about 3–5 min).
4. When it shows a green check, click it and download **TarifIbnMalek-apk** at the bottom. Unzip it to get `TarifIbnMalek.apk`.
5. Send the APK to the phone and open it (allow "install from unknown sources" if asked).

## Option B — Android Studio

1. Install Android Studio (it includes Java 17 and the Android SDK).
2. **File › Open** and choose this folder. Wait for the Gradle sync to finish.
3. Plug in the phone (USB debugging on) and press ▶ Run, or
   **Build › Build App Bundle(s) / APK(s) › Build APK(s)**.
4. The APK is in `app/build/outputs/apk/`.

From a terminal (with Android SDK and Java 17 installed):

```
./gradlew assembleRelease      # Windows: gradlew.bat assembleRelease
```
→ `app/build/outputs/apk/release/app-release.apk`

## Try it on a computer

Open `app/src/main/assets/index.html` in any browser. It's the same screen as the app.

## Changing things

- Shares, names and colours: the `SHARES` list at the bottom of `index.html`.
- App name: `app/src/main/res/values/strings.xml`.
- Publishing on Google Play: replace the debug signing in `app/build.gradle.kts` with your own key.
