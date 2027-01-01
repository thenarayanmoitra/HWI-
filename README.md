# Han Wong International website

Plain HTML, CSS and JavaScript. There is nothing to install and nothing to build. GitHub holds the files and Netlify puts them online.

## Where to change things

| What you want to change | Where |
|---|---|
| The switch, dates, form links, posters, brochures, results, videos, news, certificates | **The Google Sheet** |
| Words, photos, people, numbers, testimonials | `assets/content.js` on GitHub |
| To see if anything is wrong | Open `hanwonginternational.org/check.html` |

Changes in the Google Sheet do not use any of your Netlify allowance. They reach the website in about five minutes, and up to fifteen for someone who already has the page open.

Changes on GitHub use some of the allowance each time, so make them all in one go.

**Until the Google Sheet is connected, the website reads its own copy of the sheet in `assets/data`.** To change something before then, edit those files on GitHub.

---

## Connecting the Google Sheet, once

1. In Google Drive, make a new sheet called **HWI website data**.
2. Choose File, Settings, and set the locale to **United Kingdom**. This keeps dates in the right order.
3. Make one tab for each file in the `sheet-template` folder on your computer. In each tab choose File, Import, Upload, pick the file, then choose **Replace current sheet**. Turn off "Convert text to numbers, dates and formulas". Name the tab after the file, like `settings`.
4. Choose File, Share, **Publish to web**. Pick one tab, pick **Comma separated values (.csv)**, and press Publish. Copy the link. Do this for every tab.
5. On GitHub, open `assets/data.js` and paste each link between the quotes next to its tab.
6. Open `check.html`. It says which tabs are connected.

**Anyone can read a published tab.** Never put a date of birth, phone number, email address or private Drive link into this sheet. Keep entry lists in a different file.

---

## Running a championship from the sheet

Everything is in the **settings** tab. `phase` is the one switch.

| `phase` | What the website does |
|---|---|
| `quiet` | Counts down to the opening day and shows the team size form |
| `open` | Every button says Register now and opens the entry page, and one button there opens your Google Form |
| `closed` | Says entries are closed and judging is in progress |
| `live` | Shows a Live now button on every page, and the broadcast on the watch page |
| `results` | Says results are out and links to them |

### How to open entries

**Entries for the 7th Scotland International Open are open.** The form is called "7th Scotland International Open entry form" in your Google Forms. Its link is next to `entry_form_url` and `phase` says `open`. Use these steps for the next championship.

1. Make a **new** Google Form for this championship. The quickest way is to open the last one, press the three dots, choose "Make a copy", then change the name, the dates, the header picture and the message people see after they send it.
2. In `settings`, paste its link next to `entry_form_url`.
3. Change `phase` to `open`.
4. Wait five minutes and open `check.html`. A green tick means you are done.

In the form's settings, keep "Collect email addresses" on "Responder input". "Verified" makes everyone sign in to Google. Keep "View results summary" off, so nobody can see other people's entries.

**Which link to use.** In Google Forms press Send, then the link icon, and copy the link. The long link and the short link both work.

If the link is empty, the page says the form is coming soon. It never shows the old 2026 form.

### How people enter

1. They press Register anywhere on the website and land on the entry page. It shows how long the form takes, the dates and what to have ready.
2. They press Register now there, and your Google Form opens in a new tab.

Every entry goes straight into your Google Form. The website never stores entries.

**How long it takes.** The website says "about 5 minutes". To change it everywhere, change `entryTime` in `assets/content.js`.

To share a link, use `hanwonginternational.org/register`.

### How to close entries

You do not need to do anything on the night. When the last day ends in Edinburgh, the website says entries are closed by itself.

The next day, change `phase` to `closed`, and close the Google Form too so nobody can use a saved link.

### How to go live

1. Paste the YouTube link next to `live_youtube_url`.
2. Change `phase` to `live`.
3. Afterwards, change `phase` to `results`.

### How to publish results

1. Check the results PDF for dates of birth, contact details, bank details and private links.
2. Upload it to Google Drive and share it with "Anyone with the link", or upload it to `assets/downloads/` on GitHub.
3. In the **downloads** tab, find the Results row for this championship, or add one. Paste the link into `file_url` and change `published` to `yes`.
4. In the **awards** tab, add one row for each team award.
5. In the **broadcasts** tab, add one row for each video. Put the newest at the top.
6. In the **results** tab, add one row for each dojang, **only when its medal total has been checked**. Fill in `gold`, `silver` and `bronze` as well as `medals`, and the website ranks the teams by gold, then silver, then bronze. This also adds the championship to the all time table and to each dojang's own page. If you do not know a dojang's name, write the name of the country in both `dojang` and `country`.
7. In the **championships** tab, change `status` to `finished`.
8. In `settings`, change `phase` to `results`.
9. In the **news** tab, add a row to announce it.

### How to move on to the next championship

In `settings`, change `current_championship`, the three dates and `phase`, and empty `entry_form_url`. Copy the name exactly from the championships tab. The whole website changes together.

---

## Adding a championship

1. In the **championships** tab, add a row. Give it a short `id` with no spaces, like `so8`. Each id must be different. Set `status` to `next`.
2. In the **downloads** tab, copy the rows of another championship that is coming up and change the id.
3. In section 2 of `assets/content.js`, copy a block and change the id, names, dates and sentence. This one is on GitHub.

Write dates like `21 March 2027`. The website works out the weekday.

### The slots

Each document has its own row in the **downloads** tab. Paste a link into `file_url` and change `published` to `yes`. Until then the website shows "Coming soon" for the poster and brochure, and lists the charts and results under "Still to come".

The downloads page puts the next championship first, then the ones coming up, then past ones. A past championship stays in the list only if it has files, standings or certificates. Its broadcast is always on the watch page.

| `document` | What goes in it | Format | Size to aim for |
|---|---|---|---|
| `Poster` | The poster people see on the website | JPG or PNG, upright, about 1400 by 1980 pixels | Under 1 MB |
| `Poster for printing` | The poster for printing | PDF, A3 or A4 | Under 10 MB |
| `Brochure and guidelines` | The 12 page brochure with the rules, categories and filming guide | PDF | Under 10 MB |
| `Group chart` | The groups, after entries close | PDF | Under 5 MB |
| `Finalist chart` | The finalists, after judging | PDF | Under 5 MB |
| `Results` | The official results | PDF | Under 5 MB |

Two slots live in other tabs. The **entry form** is `entry_form_url` in settings, and **broadcasts** are rows in the broadcasts tab.

You can use a Google Drive link to a file, or upload the file to `assets/downloads/` and write its path, like `assets/downloads/7th-scotland-international-open-poster.jpg`. Use simple file names with no spaces. A link to a Drive folder does not work here.

The 4th Edinburgh Open results on this website are a corrected copy of the December file. It no longer says that all fees go to charity, and it has new pictures of this website. The results are the same.

The three 2027 brochures on this website are special copies. Page 4 asks people to email for the payment details. The full brochures, with the bank and PayPal details, should only be sent privately.

Before you publish any file, check that it shows no bank account numbers, PayPal addresses, dates of birth or private links. Anyone can open it, and an uploaded file stays in the GitHub history even after you delete it.

---

## Certificates

**One certificate** opens by its code only. Nobody can search for a student by name.

In the **certificates** tab, add one row for each certificate, with only what is printed on it. Before you fill this tab, please think about two things.

- Anyone who finds the published tab can read every row, names included. You can leave `name` empty. The page then shows the award, category and dojang without it.
- Codes that run in order, like 0001, 0002, 0003, can be guessed. For new certificates, add a few random letters to each code.

**A whole team.** In the **teams** tab, add one row for each dojang at each championship, with its country. Coaches can type the name of their dojang or their country. Anyone can do that, so only use links that are meant to be public. For two coaches, put both links in `coach_certificate_url` with a space between them.

If you do not know a coach's dojang, write `Coach` and their name in the `dojang` column, so nobody opens the wrong certificate. A team with no links yet can still have a row. The page then asks them to message you.

The 4th Edinburgh Open has its coach and team award certificates here. Athletes' certificates are not on the website. Coaches can ask for them on WhatsApp.

A link can carry the code, like `/certificates?code=HWIEO42026S0001`. The page checks it straight away and takes it out of the address.

If something is not there, the certificates page asks people to message you on WhatsApp.

## Dojang pages

Every dojang with medals or a team award gets its own page by itself, at an address like `/dojang?team=cmk-qatar`. It shows team totals and team awards, and never an athlete's name. Write each dojang's name the same way every time, so its medals stay on one page.

---

## Words and photos on GitHub

1. Open `assets/content.js` and click the pencil icon.
2. Change the text between the quote marks. Keep the quote marks and the commas.
3. Press **Commit changes**. The website updates in a minute or two.
4. Open `check.html`.

**Photos.** Put them in `assets/img/` first. JPG works best, under 1,400 pixels wide and under 500 KB.

**Numbers.** Numbers have no quote marks, like `number: 2500`. Use `text` in place of `number` to show words.

**WhatsApp number and email.** Every button uses +91 62942 78034, Master Pratim. To change it, change it in the sheet and in section 1 of `assets/content.js`, then search the pages for the old number, because a few sentences show it.

**The athlete on each championship.** In `assets/content.js`, each championship has an `athlete` line with the photo, name and country from its poster, and the colour behind them. The photo needs a clear background. Leave the line out and the poster is shown in its place.

**The 30 second film.** Replace `assets/video/hwi-in-30-seconds.mp4` and `assets/video/hwi-in-30-seconds.jpg` with new files of the same names. Keep the film under 15 MB.

**Preview pictures.** These are in `assets/social/`, 1200 by 630 pixels. `enter.jpg` has the championship name and last day to enter on it, so make a new one for each championship. Change the title and description at the top of `enter.html` at the same time.

**Team size form and email sign up.** Both arrive through Formspree. Team size messages have a subject that starts with "Team size". Formspree plans have a monthly limit on messages.

## What is in the folder

| File | What it is |
|---|---|
| `index.html` | Home page |
| `enter.html` | Entry page. Every Register button opens it. |
| `downloads.html` | Files for each championship, and filming tips |
| `results.html` | Results for each championship, and the all time table |
| `certificates.html` | Download or check a certificate |
| `dojang.html` | One page for each dojang |
| `watch.html`, `news.html`, `shipping.html` | Broadcasts, news and medal shipping |
| `partnership.html` | Dojang Partnership Programme. Send this link to dojang owners. |
| `hall-of-fame.html` | Hall of Fame, Achievers Award and ambassadors |
| `assets/data.js` | The links to the Google Sheet |
| `assets/data/` | The website's own copy of each tab |
| `assets/layout.js` | The menu and the bottom of every page |
| `assets/site.css`, `assets/site.js`, `assets/hub.js` | The design. You never need to touch these. |
| `about.html`, `charity.html`, `faq.html` and others | Old page names. They forward people, so old links keep working. |

## Short addresses

| Address | Goes to |
|---|---|
| `/enter`, `/register`, `/form`, `/tournaments` | Entry page |
| `/downloads`, `/kit` | Downloads and filming tips |
| `/results`, `/rankings`, `/past-results` | Results and standings |
| `/certificates` | Certificates |
| `/dojang` | Find a dojang's page |
| `/watch`, `/live` | Broadcasts |
| `/news` | News |
| `/shipping`, `/medals` | Medal shipping |

## What Google Analytics counts

Entry button pressed, team size sent, certificate downloaded and dojang page shared. It never receives a name, email, phone number, certificate code or dojang name from these.

## Brand

Orange `#db4a2b`, cream `#e4e2dd` and ink `#1a1612`. Headlines are in Archivo Black and everything else is in Aileron.

## Good to know

- Countdowns and closing times use Edinburgh time, for everyone in the world.
- If Google is slow or the sheet cannot be read, visitors see a short message and a WhatsApp button, never a broken page.
- Animations switch off for anyone who has asked their phone or computer for less motion.
- Add `?still` to any page address to freeze the animations for a screenshot.
- `check.html` is hidden from Google.

## The icon in the browser tab

Three files make the icon: `favicon.ico` and `apple-touch-icon.png` beside `index.html`, and `assets/favicon.png`. To change it, replace all three, then change `?v=3` to `?v=4` in the icon lines near the top of each page. Browsers keep an old icon until that number changes.

## The phone version

Everything that only affects phones is in the last part of `assets/site.css`, under the word PHONES. The computer version does not use it.
