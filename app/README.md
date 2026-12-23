# Masjid-e-Salaam app: prototype

One Expo app (SDK 54) for iPhone and Android. It has no server and takes no money. Listen live plays the masjid's own broadcast (`src/live.js`), which is silent between prayers; the browser version links to it instead.

The app has a light and a dark look, both in `src/theme.js`. It follows the phone unless someone chooses under More.

- `src/timetable.json`: the masjid's 2026 timetable. To add a year: `pdftotext -layout timetable.pdf t.txt`, then `python3 scripts/timetable.py t.txt 2027`. The script stops if a day is missing or the times are out of order. **It replaces the file, and the app then shows only that year.**
- `src/times.js`: next jama'ah, countdown, Islamic date, reminders. Check it with `npm test`.
- `src/content.js`: announcements and example events.
- Outside the timetable's year the app shows the same date's times, marked as a sample, and sets no reminders.

Browser version: `npm run web`, or `npx expo export --platform web` then `python3 scripts/one-page.py out.html`.
Check every screen: serve `dist/` on port 8099 and run `node scripts/walk.js <folder>`.
Android file: `npx expo prebuild --platform android`, then in `android/` run `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a`.
That file is signed with a test key, so it is for trying out, not for Google Play.
