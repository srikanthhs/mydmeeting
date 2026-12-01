# HOD Action Tracker (mydmeeting)

Follow-up tracker for action items from the District Collector's Monday HOD review meeting, Mayiladuthurai.

- Static site: `index.html`, no build step. Deploy on Vercel with the "Other" framework preset.
- Data: Firebase project `mydmeeting-43bc1`, collection `hodActions`. Anonymous sign-in must stay enabled.
- Anyone with the link can view. Editing needs the admin password (button **Admin login**). To change it, put the SHA-256 of the new password in `EDIT_HASH` in `index.html`.
- First load: log in as admin, then **Import Excel** with *HOD Open Action Items Tracker.xlsx*.
- **Departments** (admin): add departments to the list used in filters and new actions. Stored in the record `_departments` in the same collection; the app hides records whose ID starts with `_` from the item list.
- **Field inspections**: summary of the Field Visits app's inspections (by department, officer, block, week), a "needs follow-up" filter, copy-for-meeting text, CSV export, and **Make action item** to turn an inspection into a tracked action (the action keeps a `fromInsp` link). Admins load the app's CSV export with **Import inspections (CSV)**; repeats are skipped. Stored in the same collection as records `_fi_meta` and `_fi_<set>_<n>` (300 inspections each); each import writes a new set, then removes the old one.
- **Backup** (admin): downloads every item with its full history as a JSON file. Take one a week.
- Works offline: `sw.js` caches the app, and Firestore keeps a copy of the data on the device. Changes made offline sync when the connection returns.
- `vercel.json` adds basic security headers and stops `sw.js` from being cached, so updates reach phones straight away. To roll out a change to cached files, bump `VERSION` in `sw.js`.

Note: the passcode only hides the edit controls. Real write protection needs Firestore security rules (for example Firebase Auth users with an editor list).
