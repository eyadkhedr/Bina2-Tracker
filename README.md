# bina2 Tracker

Offline PWA for tracking the weekly homework of the دورة. Data stays on the phone (localStorage).

## Deploy (free, GitHub Pages)
1. Create a new public GitHub repo and upload all files in this folder to the root.
2. Settings > Pages > Source: Deploy from a branch > `main` / root > Save.
3. Open `https://<username>.github.io/<repo>/` on the phone.

## Install (do this BEFORE entering data)
- Android (Chrome): menu > Install app.
- iPhone (Safari): Share > Add to Home Screen. Safari and the installed app keep separate storage on iOS.

## Backup
Settings > Export. Save the file to Drive / iCloud / send it to yourself. Import restores it.

## Rules
- Day = Fajr to Fajr (Giza time, calculated offline, Egyptian Authority method; adjustable in minutes in Settings).
- Week = 7 days starting at the Fajr after Tuesday's Isha. The summary shows the report time (Tuesday Isha).
- Mutlaq dhikr auto-checks when the total of all counters reaches 30.
- Streak = consecutive days with 70%+ of the daily items done.

## Adding new homework
Open `app.js`, find `defCfg` (marked HOMEWORK) and add a line to `daily` or `weekly`, e.g. `{id:'x1',n:'اسم المهمة',g:'other'}` (add `q:1` to allow made-up status). Ids must be unique and never reused. Commit and push.

Optional `from:'YYYY-MM-DD'` on a daily/weekly item makes it count only from that date, so the monthly stats stay fair when homework is added later.


Shared calendar: put the Google Calendar shareable link in `const CAL` (app.js) and a Subscribe button appears in Settings.
