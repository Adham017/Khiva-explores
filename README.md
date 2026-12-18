# Ichan Kala Guide — No Internet Needed

School project — **Problem 1: Lost in Ichan Kala** (2026)

## What is this project?

Tourists in Khiva (Uzbekistan) often cannot find information about the monuments of
Ichan Kala in their own language, and many of them have **no mobile internet** inside the old city.

Our solution: every monument gets a small printed **info stand** with

- a short text in **Uzbek, Russian and English**,
- a simple map,
- a **QR code that contains the text itself** (not a website link).

Any phone camera can read this QR code and show the text — **no internet needed**.

This website is our project site. It:

- explains the problem and our solution,
- shows all monument texts in 3 languages,
- has a map you can print or save as PDF before your trip (for example on hotel Wi-Fi),
- makes the offline QR codes and prints an A4 stand for every monument,
- works **offline** after the first visit (it is a PWA — Progressive Web App).

It is a pure static site: HTML, CSS and plain JavaScript. No frameworks, no build step,
no server code, nothing loaded from the internet.

## Files

```
index.html            the page (all sections)
css/style.css         design, mobile layout and print layouts
js/config.js          ← EDIT: team, Form link, survey numbers, chart, photos, AI sentence…
js/data.js            ← EDIT: monument names and texts (UZ / RU / EN)
js/app.js             the program (cards, language tabs, map, QR codes, printing)
js/vendor/qrcode.js   QR code library (qrcode-generator by Kazuhiko Arase, MIT licence)
js/vendor/LICENSE-qrcode-generator.txt
manifest.json         app name and icons (for "Add to Home screen")
service-worker.js     saves all files for offline use
icons/                app icons
images/               ← PUT YOUR PHOTOS HERE (poster, drawings, design steps)
```

## How to open it on your computer

You can double-click `index.html` and most things work. **But offline mode (the service
worker) only works when the site is opened from a web server.** The easiest way:

1. Open a terminal in this folder.
2. Run:
   ```bash
   python3 -m http.server 8000
   ```
   (On Windows you may need `py -m http.server 8000`.)
3. Open <http://localhost:8000> in your browser.

Stop the server with `Ctrl + C`.

## How to edit `js/config.js`

Open `js/config.js` in any text editor (Notepad, VS Code…). Change only the text between quotes:

```js
googleFormLink: "https://forms.gle/your-form-id",
teamName: "Khiva Explorers",
group: "10-B",
members: [
  { name: "Aziza", role: "Designer" },
  ...
],
surveyResults: {
  averageSearchTime: "12",                       // shown as "12 min"
  mostNeededLanguages: "English, Russian",
  respondents: "48"
},
```

- Keep the quotes `"` and the commas `,` at the end of lines.
- The survey button only becomes clickable when the link starts with `https://`.
- Values left as `"__"` are shown as empty placeholders.
- Values in CAPITALS like `"WHAT_MEMBER_1_MADE"` are shown as "(to be added)" until you replace them.

### Parts that match the teacher's brief

`js/config.js` also has these (each one is explained by a comment in the file):

| Brief asks for | Field in `config.js` | Shown in section |
|---|---|---|
| Problem in 1 sentence, poster photo | `problemSentence`, `photos.poster` | Home |
| Person you drew, "How might we…?" | `photos.personDrawing`, `howMightWe` | Problem |
| Chart, 2 best numbers | `chart`, `bestNumbers` | Problem |
| Drawing, twist, 1 benefit, 1 limit, 1 risk | `photos.solutionDrawing`, `solution` | Solution |
| Photos of all 5 steps | `designSteps` | Design steps |
| What each student made | `members[].made` | Team |
| One sentence about AI | `aiSentence` | Team |

`howMightWe` and `solution` already have draft sentences. **Rewrite them in your own words.**

The chart is drawn from your numbers. Replace each `null` with how many people chose that answer:

```js
chart: {
  question: "Which language do you need for monument information?",
  answers: [
    { label: "English", count: 18 },
    { label: "Russian", count: 11 }
  ]
},
```

### Adding photos

1. Make the photo small (a JPG under about 300 KB is enough for a website).
2. Put it in the `images` folder, e.g. `images/poster.jpg`.
3. In `config.js` write the path: `poster: { src: "images/poster.jpg", alt: "Our project poster" },`
4. Write a short `alt` text that says what is in the photo (for people who cannot see it).

Photos are saved for offline use the first time the site is opened online.
Until a photo is set, an empty dashed frame is shown.

**Stay safe:** no phone numbers, home addresses or ID numbers anywhere on the site
(also check the photos). Photos of people only when they say yes.

## How to edit `js/data.js`

Each monument looks like this:

```js
{
  id: "kunya-ark",                 // short name, no spaces
  mapNumber: 4,                    // number on the map and on the stand
  names: { uz: "...", ru: "...", en: "..." },
  text:  { uz: "...", ru: "...", en: "..." },
  built: { uz: "...", ru: "...", en: "..." },   // or null
  map:   { x: 152, y: 205 }        // marker position on the map
},
```

Tips:

- Keep each text **short (under ~300 characters)**. All three languages go into one QR code.
  Shorter text = smaller, easier-to-scan QR code. Open a monument on the site to see how many
  bytes its QR code uses ("Show the text inside the QR code").
- Uzbek uses Latin letters (oʻ, gʻ, sh, ch). Russian uses Cyrillic.
- Map positions: the city wall goes from x = 100 (west) to x = 380 (east)
  and from y = 60 (north) to y = 520 (south).
- Do not use the `"` character inside a text, or put a `\` before it: `\"`.

## Updating the site after changes

The site saves itself for offline use. After you change a file:

- **Reload the page twice** — the first reload downloads the new files in the background,
  the second one shows them.
- If you **add a new file**, also add it to the `ASSETS` list in `service-worker.js` and change
  `CACHE_VERSION` (for example `"v1"` → `"v2"`).

## Printing

- **Map:** go to the Map section → "Print / Save map as PDF". In the print window choose
  "Save as PDF" to keep it on your phone.
- **Stand:** open a monument → "Print stand (A4)". It prints one A4 page with the 3 texts,
  a small map with "You are here", and the big QR code. Use A4 paper, scale 100%.
  Turn on "Background graphics" in the print options for the coloured parts.

Test each printed QR code with a few different phones before putting it on a stand.

## Publish on GitHub Pages (free)

1. Create a free account at <https://github.com> (if you do not have one).
2. Click **+** (top right) → **New repository**.
   - Name it, for example, `ichan-kala-guide`.
   - Choose **Public**.
   - Click **Create repository**.
3. On the new repository page click **uploading an existing file**
   (or **Add file → Upload files**).
4. Drag **all files and folders** from this project folder into the browser window
   (`index.html`, `css`, `js`, `icons`, `manifest.json`, `service-worker.js`, `README.md`).
   `index.html` must be at the top level, not inside another folder.
5. Click **Commit changes**.
6. Go to **Settings → Pages**.
7. Under **Build and deployment → Source** choose **Deploy from a branch**.
   Branch: **main**, folder: **/ (root)**. Click **Save**.
8. Wait 1–2 minutes and refresh the Pages settings. Your site address appears there, like
   `https://YOUR-USERNAME.github.io/ichan-kala-guide/`.
9. Open the address on your phone once while online — after the
   "✓ Available offline" message the whole site works without internet.

All paths in the project are relative, so it works inside the `/ichan-kala-guide/` folder of
GitHub Pages without any changes. GitHub Pages uses HTTPS, which offline mode needs.

To update the site later: open the repository → open a file → click the pencil ✏️ icon → edit →
**Commit changes**. Or upload the changed files again.

## Credits

- QR codes: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase, MIT licence
  (see `js/vendor/LICENSE-qrcode-generator.txt`). "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.
- Map: schematic, drawn by hand, not to scale.
