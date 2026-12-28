# Omni Data 2 – admin and helpers

Omni Data records store visits: store number, job type, GPS location, date and time, remarks, product quantities and SERIAL RANGE barcode scans. It exports them to Excel.

Version 2 shares visits between phones through a free Google Firebase database:

- **Admin (you):** sees, edits and exports everyone's visits, adds helpers, and chooses which templates each helper gets. The admin link works on up to 2 devices.
- **Helpers:** each one joins with their own link. They add, edit and see only their own visits, using only the templates you give them. **Only the admin exports**: helpers have no Export tab, and their visits show **Collected** once you've exported them.
- **Shared team account:** an account can allow 2 phones. Both phones see each other's visits within a second or two.
- **No signal:** visits save on the phone and send themselves when the connection is back.

## Setup, in this order (about 15 minutes, once)

### 1. Create the Firebase database (free, no credit card)

1. Go to <https://console.firebase.google.com> and sign in with your Google account.
2. Click **Create a project**. Name it `omni-data`, turn **off** Google Analytics, and click **Create project**.
3. In the left menu open **Databases & Storage › Firestore** and click **Create database**. If it asks for an edition, pick **Standard**. Choose the location **asia-southeast1 (Singapore)**, choose **Start in production mode**, then **Create**.
4. Still in Firestore, open the **Rules** tab. Delete everything in the box and paste the whole content of `firestore.rules` from this folder. Click **Publish**.
5. Open **Security › Authentication** (click **Get started** if it shows). On the **Sign-in method** tab, click **Anonymous**, switch it on, and click **Save**. (This lets each phone sign itself in. Nobody needs a password.)
6. Click the gear icon next to **Project Overview**, then **Project settings**. Under **Your apps**, click the **</>** (web) icon. Name it `Omni Data`, leave Firebase Hosting unticked, and click **Register app**. On **Add Firebase SDK**, either tab works: a grey code box contains `const firebaseConfig = { ... }`.

### 2. Firebase settings in config.js

Already done: `config.js` holds the settings for the project **omni-data-676a1**. If you ever make a new Firebase project, replace the values in `config.js` with the new project's `firebaseConfig`.

These values only identify your database. The rules you published are what protect the data.

### 3. Upload to GitHub

Upload **all the files in this folder** to your GitHub repository (there are no sub-folders), replacing any old ones with the same names. Select them all, drag them onto the repository's **Add file › Upload files** page, then click **Commit changes**.

### 4. Become the admin on your iPhone

Open the new Omni Data link in Safari on your iPhone, add it to the Home Screen, and open it from there. It shows **Set up Omni Data**. Tap **Make this the admin**. Only the first device can do this; after that, setting up is closed for good.

**Bringing over your earlier visits:** the new version has its own address, and iPhone keeps each Home Screen app's data separate. So:
1. In the **old** Omni Data app, go to **Settings › Save backup file** and save it to Files.
2. In the **new** app, go to **Settings › Import backup from the earlier version** and choose that file.

Its visits are added to your admin account, and visits you had already exported stay marked as exported.

### After step 4: create one database index (once)

The first time the admin phone opens Omni Data, the Visits tab shows **One-time setup** with a **Create index** button. Tap it: Firebase opens with the index already filled in. Sign in if asked and tap **Save**. It is ready after a few minutes; then close and reopen Omni Data. The button disappears.

The index lets each phone load the visits waiting for export only once instead of twice, which roughly halves the daily reads at month end. Until it exists, everything still works the old way.

If the button doesn't open the right page, make it by hand: **Databases & Storage › Firestore › Indexes › Create index**. Collection ID `visits`, query scope **Collection**, fields `adminExportedAt` Ascending and `createdAt` Ascending. Click **Create**.

### 5. Add your helpers

Go to the **Team** tab and tap **Add helper**. Fill in the name (for example "Ali", or "Team B" for the shared account), how many phones may use the account (2 for the shared team), and which templates they get. Then tap **Share** to send the join link, for example on Telegram.

- **iPhone:** the link opens a page with a join code. The helper copies the code, adds Omni Data to the Home Screen, opens it from there, and pastes the code. iPhone keeps Home Screen apps separate from Safari, which is why the code is pasted inside the app.
- **Android:** the link joins straight away.

To use Omni Data as admin on a second device, go to **Team › Admin**, copy the admin link and open it there. Keep the admin link to yourself.

## Client accounts

A client account is for someone who should see the data but not change it, for example your client.

- **Adding one:** on the **Team** tab, tap **Add client**. Give it a name (for example "Client Account") and choose 1–5 phones, then **Share** the join link. Joining works like it does for helpers. You can add several client accounts.
- **What a client sees:** everyone's visits (yours included) and all templates. Every visit opens **view only**: they can't add, edit or delete anything, and the database rules refuse it too.
- **Client export:** on their **Export** tab, the client chooses a template, **All accounts** or one account, and **From**/**To** dates (or **From the earliest visit**).
  - The result is one Excel file, with a **NAME** column first showing whose visit it is.
  - **Up to 5 exports a day per client account**, counted across all its phones and reset at midnight (Singapore time). A try that finds no visits doesn't count. The database rules keep the count, so clearing the app doesn't reset it. You, the admin, have no limit.
  - **It never marks anything as exported**, so your month-end export is unaffected.
  - Exporting needs internet, because it reads straight from the database.
- **How far back:** visits are deleted 30 days after your export, so with monthly exports a client can reach roughly the current month plus the previous one.
- **Switching off or deleting** a client works like for helpers. **Delete this client** removes only the client account, its phones and its link.
- Clients get names from a names-only list your phone keeps up to date, so they never see join links.

## Everyday use

- **Team tab** (admin):
  - Change a helper's templates or phone limit.
  - Remove a phone, for example when a helper changes phone. They then join again with the same link.
  - **Make a new link**: the old link stops working, and phones already joined stay joined.
  - **Switch an account off**: its phones stop working at once, and its visits are kept. Switched-off helpers are tucked under **Show switched-off** at the bottom of the list.
  - **Delete this helper**: removes the helper for good, with their visits, export history, scanned ranges, phones and join link. It only works once all their visits have been exported, and it needs an internet connection. Files you already exported are not affected.
- **Visits tab** (admin): choose **Everyone** or one person. Each visit shows whose it is.
- **Hide exported** (helpers: **Hide collected**): a button at the top of the Visits list shows only visits not yet exported. Each phone remembers its own choice.
- **Export** (admin): **Export all** makes one Excel file per person with their new visits, for example `Omni_Data_Ali_2026-12-25_1030.xlsx`. Each person can also be exported on their own.
- **Exported visits are view only, for everyone (admin included):**
  - Once you have exported a visit, it opens with **Close** instead of Save, and nothing can be changed. Make any corrections in the exported Excel file. Helpers see it as **Collected**.
  - This is enforced by the database rules too, so it holds even on a phone running an older version.
  - If someone has a visit open while it is exported, their Save is refused with a message.
  - Helpers can delete their own visits only until they are exported. The admin can still delete any visit.
  - Visits a helper exported with an earlier version (2.1 or before) stay locked. They show **Exported by you** on the helper's phone and **New · helper exported** for you, and still go into your next export.
- **Duplicate scans:** a serial range scanned by anyone on the team triggers the warning. Helpers are only told "another account's visit", not whose.
  - Each range is remembered until 30 days after its visit was exported, then forgotten together with the visit.

## How long things are kept

- **Visits are deleted 30 days after your export**, together with their scanned ranges and that export's history (so **Share again** covers the last 30 days). Your phone does this about once a day, shortly after you open Omni Data.
- Visits that were never exported are never deleted.
- **Keep your exported files.** After 30 days they are the only copy.
- **Templates tab** (admin): edit fields when products change. Changes reach helpers' phones at once. **Remove template** hides it from everyone but keeps its visits, and you can bring it back.
- **Settings › Save backup file** (admin): saves every template and every visit from everyone into one file.

## If something doesn't work

- **"One setup step left":** `config.js` still says `null`. Do step 2 and upload `config.js` again.
- **"Could not sign this phone in":** check the internet connection. Also check that **Anonymous** sign-in is switched on (Security › Authentication › Sign-in method).
- **Visits don't appear on other phones:** check the rules were published (Databases & Storage › Firestore › Rules).
- **"One-time setup" with a Create index button:** the database index isn't made yet, or is still building. See "After step 4" above.
- **Scanning won't start:** Settings › Check scanner shows which part is missing.

## Updating the app later

Upload the changed files (or simply all of them again). In `sw.js`, change the `VERSION` line (for example `omni-v2.5.2`). If `firestore.rules` changed, paste it into Firebase and click **Publish** too. `config.js` is always fetched fresh, so changing it needs no version change.

## Files

- `index.html`, `app.css`, `app.js`: the app
- `cloud.js`: connection to the Firebase database
- `config.js`: which Firebase database to use (your settings)
- `firestore.rules`: security rules to paste into Firebase
- `xlsx.js`: writes the Excel files
- `sw.js`: lets the app open with no signal
- `manifest.webmanifest`, `icon-*.png`, `favicon-32.png`: home-screen name and icon
- `firebase.js`, `barcode-detector.js`, `zxing_reader.wasm`, `quagga.min.js`, `zxing-js.min.js`, `hg-*.woff2`: Firebase, the barcode readers and the font, bundled so everything works offline (licences in `LICENSES.txt`)
