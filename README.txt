# Email Tools
AT&T Performing Arts Center — Internal Tools

A set of email-building tools. The main page (http://localhost:3000) lists
every tool; pick one to open it. Each tool lives in its own folder:

   public/index.html                  main page (tool picker)
   public/tools/culture-calendar/     Culture Calendar HTML Generator
   public/tools/wide-blocks/          Wide Blocks
   public/tools/square-blocks/        Square Blocks
   public/tools/standard-grid/        Standard Grid
   public/tools/main-feature/         Main Feature
   public/tools/main-features/        2 Main Features
   public/tools/ticket-dfw/           Ticket DFW
   gmail-auto-reply/                  Ticket DFW Gmail auto-reply (Apps Script)
   public/vendor/                     shared libraries

To add a tool: create public/tools/<name>/index.html and add a card for it
in public/index.html.

---

## Requirements
- Node.js 16 or later (https://nodejs.org)

---

## Setup (first time only)

1. Unzip this folder somewhere on your computer.
2. Open a terminal / command prompt and navigate to the folder:
   cd oac-rush-generator
3. Install dependencies:
   npm install

---

## Running the tool

Every time you need to use the tools:

   npm start

Then open your browser and go to:

   http://localhost:3000

To stop the server, press Ctrl+C in the terminal.

---

## Email Builder

Put pieces from several tools into one email. In any tool, generate the HTML
and click "Add to Email". Then open Email Builder (home page) to:
  - reorder pieces (drag, or the arrows), rename or remove them
  - set the space between each pair of pieces
  - preview the whole email at desktop and phone width
  - watch the size meter (Gmail clips emails over about 102 KB)
  - copy or download the combined HTML

The combined HTML is table rows: paste it between your template's header and
footer, like the other tools. Pieces are snapshots: to change one, regenerate
it in its tool and click Add to Email again, then choose "Replace the earlier
one instead". The board is saved in your browser on this computer only.

---

## Website version (shaandotstudio.com/email-tool)

The website runs a copy of these tools with neutral branding. Two parts:

1. The server, hosted on Render from this repo (see render.yaml). It runs in
   public mode: only the website may call it, each visitor gets a limited
   number of page fetches per 10 minutes, and the debug endpoint is off. The
   Culturalyst key is entered in Render's dashboard, never in the repo. It's
   a portfolio demo, so there's no Chrome on the server: Culturalyst links
   show a "not in the demo" message (the local tool still reads them). The
   Dockerfile is ready if that ever needs to change. Plan: Starter (always
   awake).
2. The pages, copied into the website repo by:
     node scripts/export-website.js <website folder> <Render server URL>
   Re-run it after changing a tool, then push the website repo.

---

## Culture Calendar HTML Generator

Paste the Culture Calendar email (or upload an Excel/CSV sheet), auto-fetch
show images from each event page — including 3rd-party ticketing sites —
and generate copy-ready HTML blocks for ActiveCampaign.

## How to use

### Option A — Paste the email
1. Paste the email into the text area (tab defaults to this).
2. Click "Parse Shows" — the tool extracts all shows automatically.

### Option B — Upload an Excel/CSV sheet
1. Click the "Upload Excel" tab.
2. Choose a .xlsx/.xls/.csv file with one show per row, columns in this
   order: Presenter, Title, Subtitle, Date Text, Venue, CTA, Link.
   A header row is fine — it's detected and skipped automatically.
   A leading apostrophe in a cell (e.g. 'Tis the Season) is kept.

### Option C — Edit existing HTML
1. Click the "Import HTML" tab.
2. Paste HTML this tool generated before (or a whole email containing those
   show blocks), or click "Open .html file…".
3. Click "Load Shows" — every show fills back into the cards, images and
   crops included. Edit what you need and generate fresh HTML.

### Then, any way:
3. Click "Fetch All Images" to auto-pull a photo for every show at once, or
   use a show's own buttons:
   - the fetch icon auto-picks the best photo from that show's page, or
   - the gallery icon opens every image found on the page so you can pick
     one and drag/zoom to crop it manually.
   All images are cropped to 16:9 and loaded at 400×225 (twice the 199px
   they're shown at, so they stay sharp), whichever method you use. The
   size is set by PHOTO_WIDTH / PHOTO_HEIGHT in the tool's code. A green "✓" badge appears on each show when successful;
   if nothing is found, paste an image URL manually, or pick one from the
   "Preset image…" dropdown (hard-coded links in public/tools/culture-calendar/preset-images.js;
   presets are used as-is, not cropped).
4. Review/edit any field if something was misread.
5. Click "Generate HTML", then "Copy HTML" or "Download .html".
6. Paste the HTML blocks into your ActiveCampaign template.

---

## Notes

- Images are fetched server-side to avoid browser CORS restrictions.
- Event links can point at attpac.org, ticketdfw.com, or any 3rd-party
  ticketing/event page — the server blocks requests aimed at internal/
  private network addresses for safety, but otherwise fetches any public
  http/https page you give it.
- AT&T's own imgix-hosted photos are cropped via imgix directly (matches
  the original finalized templates exactly). Everything else is cropped/
  resized to 400×225 via images.weserv.nl (wsrv.nl), a free public image
  proxy — the final image URL in the HTML points there, not at your
  computer, so no image hosting/storage is needed on your end.
- Pages are fetched politely: at most two at a time from the same site, and
  if a site answers "429 Too Many Requests" the tool waits as long as the
  site asks (up to 20 seconds) and tries again, up to 3 times.
- Some sites (dma.org, for example) build their pages with JavaScript, so
  the page the server downloads is empty. When that happens the server opens
  the page in a hidden Chrome window, like a browser would, and reads the
  finished page — using the event info the page publishes for Google and
  social media if it has any, otherwise the largest text as the title, the
  text under it as the description, and the biggest picture as the image.
  This needs Google Chrome (or Microsoft Edge) installed; set CHROME_PATH if
  it's somewhere unusual. After updating the tool, run "npm install" once.
- dma.org pages are read straight from the DMA's own content files, which is
  faster and also gets the exact dates.
- culturalyst.com event links are read from Culturalyst's own event data
  (presenter, title, dates, venue, description, photo). Culturalyst's bot
  protection turns away plain requests, so this goes through the hidden
  Chrome window too, and needs Chrome installed. A link to an event that
  isn't public says so instead of picking up a wrong image.
- API keys go in a file called ".env" next to server.js (copy .env.example
  and fill it in). That file is never uploaded to GitHub. Restart the server
  after changing it. Culturalyst's key goes on the CULTURALYST_API_KEY line;
  event data currently loads without it, but it's sent along in case
  Culturalyst later lets keyed requests skip its bot protection.
- If an image can't be auto-fetched, the HTML still outputs with
  INSERT_IMAGE_URL_HERE as a placeholder you can swap manually.

---

## Wide Blocks

1. Paste one or more attpac.org event links (one per line) and click
   "Load Shows". The presenter, title, dates, venue and photo are read from
   each event page; the year is dropped from the dates.
2. Check each show. Price defaults to $25; "Second Bold Line" is optional
   (e.g. a subtitle). Use the arrows to reorder shows.
3. Copy or download the HTML and paste the rows into the email's main
   675px table.

---

## Square Blocks

The "Upcoming Shows" squares: three per row, each with an image, the show
details and a red Buy Tickets button.

1. Paste attpac.org event links (one per line) and click "Load Shows". The
   presenter, title, dates (with year) and venue come from each page.
2. Paste an image link into each show — images start blank. Use "Extra Line"
   for things like "2pm Matinee Performance". Use the arrows to reorder.
3. Copy or download the HTML and paste the rows into the email's main 675px
   table. Shows fill rows of three in order; if the last row is short, the
   leftover spots are left empty.

---

## Standard Grid

Like Square Blocks (show details, red Buy Tickets button), but two per row,
and each show's photo is pulled from its attpac.org page automatically and
kept in the website's 16:9 shape (1920 x 1080), shown 297px wide. The
grey boxes in a row all match the taller one, so the buttons line up. On
phones the blocks stack one per line, full width (works in Gmail too). With
an odd number of shows, "Last show on its own" (above the show list) puts
the last one on the left or centered. Photos are
loaded as light 600 x 338 files. To use a different photo, paste its link
into the show's Image URL box.

---

## 2 Main Features

The two side-by-side featured shows at the top of an email, with an optional
28px heading above them ("Two New Shows Are On Sale Now!").

1. Paste two attpac.org event links and click "Load Shows" — the first goes
   on the left, the second on the right (use the arrows to swap).
2. Each show's photo is filled in from its event page and cropped to 16:9
   (paste a different image link to replace it). Use "Extra Line" for a time
   like "8:00 p.m.". Edit or clear the heading as needed.
3. Copy or download the HTML and paste the rows into the email's main 675px
   table. With only one show loaded, the right side is left empty.

---

## Main Feature

The single big feature right under the email header: a full-width image, a
28px headline, "Dates | Venue", a blurb, a button and an optional note.

1. Paste one attpac.org event link and click "Load Show". The image (cropped
   to 16:9), dates, venue and a starting blurb come from the event page.
   Loading another link replaces the current show.
2. Type a tagline over the headline (it starts as the show title), trim the
   blurb, and set the button text and link (e.g. a presale login link). The
   note below the button is optional — a bold part and a regular part.
3. Copy or download the HTML and paste the rows into the email's main 675px
   table, under the header.

---

## Ticket DFW

The Ticket DFW email body: one featured show (full-width image, title,
"Dates | Venue", short description and an orange Get Tickets button), then
"More Upcoming Events" — each with a small image, presenter, title, venue,
dates and a Get Tickets link, with a black line between them.

1. Paste the featured show's ticketdfw.com link in the first box and the
   other events' links (one per line) in the second, then click "Load Shows".
   The description is the event page's short description (the line under
   the title). Some pages list no venue — fill it in by hand.
2. Edit anything, reorder or remove events, or change the heading.
3. Copy or download the HTML and paste it as the email body.

The HTML is built by public/tools/ticket-dfw/builder.js, which the Gmail
auto-reply below also uses.

---

## Ticket DFW — Gmail auto-reply

A Google Apps Script that watches Gmail and does the Ticket DFW tool's job
by itself. When an email from shaan.sekhon@attpac.org with "TICKET DFW" or "TDFW" in
the subject arrives, it takes the ticketdfw.com links in it (the first one
is the featured show, the rest are "More Upcoming Events"), builds the HTML
and emails it back with the subject "Ticket DFW HTML": the .html file is
attached and a preview is in the message, plus a list of anything missing
(e.g. a venue). It runs on Google's servers, so this computer doesn't need
to be on. The sender, subject text and timing are at the top of Code.gs.

Setup (once), signed in to the Gmail account the emails are forwarded to:
1. Go to https://script.google.com and click "New project". Name it
   "Ticket DFW auto-reply".
2. Replace everything in Code.gs with gmail-auto-reply/Code.gs.
3. Click + next to Files > Script, name it "Builder", and replace its
   contents with public/tools/ticket-dfw/builder.js.
4. Click the save icon. In the function menu at the top choose "setup",
   then click Run. Allow the permissions it asks for (Gmail, and fetching
   the event pages). Google may warn that the app isn't verified — click
   Advanced > Go to Ticket DFW auto-reply; it's your own script.
5. Done. It checks every 5 minutes. Emails that were already in the inbox
   are skipped; forward a new one to test it.

- To stop it, choose "stop" in the function menu and click Run.
- After changing builder.js, paste it into Builder again so the emails
  match the web tool.
- If something goes wrong, the reply's subject is "Ticket DFW HTML —
  failed" with the error. Runs are listed under Executions (left sidebar).
