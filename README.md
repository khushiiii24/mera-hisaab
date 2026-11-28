# Mera Hisaab

A voice-first wage record for daily-wage construction workers. The worker speaks in Hindi, Bhojpuri, Odia or English, and the app keeps track of the days he worked, the advances he took, the payments he got and the money he is still owed. When the contractor pays less than expected, the worker has a dated record, and can send it on WhatsApp as a picture.

**No API keys are needed.** Everything runs in the browser, and the records stay on the phone.

## Run it

```bash
docker compose up --build
```

Then open **http://localhost:8080** in **Google Chrome**.

Without Docker (Node 20 or newer):

```bash
npm install
npm run dev        # http://localhost:5173
```

Voice input needs Google Chrome (Android or desktop). Firefox does not support it, and Edge often refuses with "language not supported". The microphone works on `localhost`; a hosted copy needs HTTPS.

## The look: his own bahi-khata

The contractor keeps a register; now the worker has his own. The whole app is drawn as a ledger book:

- **Cover and pages**: crimson cloth with gold foil for the cover (language screen, guide, laptop sidebar, phone top bar), ruled paper with a red double margin for every page.
- **Money is handwritten**: every amount is written in ink (Kalam, a handwriting face with Devanagari): green for what he earned, red for what he took.
- **The balance is a sum**: earnings, minus advances, minus payments, a line, then the balance, double-underlined the way accountants mark a total. Anyone can check the arithmetic.
- **Attendance like a muster roll**: the week is a register row with handwritten ✓ for a full day and ½ for a half day.
- **Ledger rows**: each entry sits on a ruled line with its date in the margin.
- **The stamp**: when an entry is saved, a rubber stamp **पक्का** (*Saved*) thumps onto the reply; settling up stamps **बराबर** (*Settled*).
- **Wax-seal mic** in crimson and gold; it turns gold while it hears words, which appear as handwriting on a slip of ledger paper.
- **Laptop**: the sidebar is the book's spine, and the home screen opens as a two-page spread with a gutter down the middle.
- **Night ledger**: dark mode turns the pages indigo with chalk-white ink.
- **The share card** is a page torn from the book: cover band, ruled lines, the sum, each entry, and a dated stamp.

Type: two font families only. Baloo (Baloo 2 for Devanagari and Latin, its Baloo Bhaina 2 cut for Odia) for every title, label and button, and Kalam for the handwritten money. Both are bundled, so nothing is fetched from the internet.

## First time it opens

1. **Choose a language**: Hindi, Bhojpuri, Odia or English. Each button speaks its own name, so it can be picked without reading.
2. **A four-step guide** explains what the app is for, how to speak, how to fix mistakes and how to share the record. Each step is read aloud. It can be skipped, and replayed later from the Help tab.
3. **Setup**: the worker says or types his name, picks his usual day's wage (₹500 to ₹900 here, anything from ₹300 to ₹1,500 in Settings), and allows the microphone.

A demo week is preloaded (3 days at ₹700 before today), so the screens are never empty during a demo. **Settings → Reset demo** brings it back.

## How to speak

**Tap the green mic once and speak.** It stops by itself when the worker pauses (about 1.5 seconds of quiet). There is nothing to hold. Tap again to stop early. On a laptop, the **Space** key does the same.

While listening, the screen shows the words as they are heard, a live sound ring, and a short reminder of what to say. Every amount is read back with "Sahi hai?" and saved only after "haan" or the green button.

## The four tabs

| Tab | What it is for |
|---|---|
| **Home** | Money still owed, in large type, with the sum written out (earned − advances − payments). A week strip shows each day as full, half or no work. Four big tiles (work, advance, payment, send) open picture forms for people who prefer not to speak. Recent entries and example sentences sit below. |
| **Chat** | The whole conversation as voice notes, like WhatsApp. Each reply can be replayed. Quick buttons for balance, send, undo and help. |
| **Record** (हिसाब) | The totals, an **earnings graph** (one bar per day for the last 7 to 14 days, the daily wage as a dashed line, half days hatched, and dots under the days money was taken), and a **site-wise split** (for each site: days worked, earned, received, and what it still owes, with a bar showing how much has been paid). Then every entry, grouped by week, with filters. Tap any entry to change or delete it. **Settle up** records the remaining balance as paid. |
| **Help** (मदद) | How to use the app in three steps, example sentences grouped by task (each can be heard or tried with one tap), common questions, the guide, and installing the app on the phone. |

Replies appear in a panel over whichever screen is open, so the worker never has to switch to the chat to see what the app understood.

## Try the voice flow

Say these in order (Hindi shown in English letters; Devanagari works the same):

| You say | Mera Hisaab replies |
|---|---|
| Aaj Sharma ji ki site pe poora din kiya, 700 rupaye | Aaj Sharma ji ki site, poora din, 700 rupaye. Sahi hai? |
| haan | Likh liya. Is hafte 4 din, 2,800 rupaye. |
| Thekedar se 500 liye → haan | 500 advance likh liya. Ab baaki 2,300. |
| Aaj 2,000 mile → haan | 2,000 payment likh liya. Ab baaki 300 rupaye. |
| Kitna banta hai? | Days, earnings, advances, payments and balance, as a table and read slowly |
| Hisaab bhejo | An image card with dates, sites, amounts and the balance, with a WhatsApp button |
| Galat hai, kaat do → haan | Removes the last entry |
| Pura hisaab ho gaya → haan | Records the remaining balance as paid |
| Madad | Lists what can be said, and opens the Help tab |
| Sharma ji se 500 liye → haan | Sharma ji se 500 rupaye advance. The advance is counted against Sharma ji's site in the site-wise split |
| Aaj aadha din kiya | Uses half the usual wage and reads it back so it can be corrected |

The same sentences work in Bhojpuri (*केतना बनत बा?*) and Odia (*ମୋର କେତେ ବାକି ଅଛି?*).

In English:

| You say | Mera Hisaab replies |
|---|---|
| Today I worked a full day at Sharma ji's site, 700 rupees | Today, Sharma ji's site, full day, 700 rupees. Is that right? |
| yes | Saved. This week, 4 days, 2,800 rupees. |
| Took 500 advance from the contractor → yes | Saved the 500 advance. You still have to get 2,300. |
| Got 2,000 today → yes | Saved the 2,000 payment. You still have to get 300 rupees. |
| How much do I get? | The week's days, earnings, advances, payments and balance |
| Send my record | The share card |
| Wrong, delete it → yes | Removes the last entry |
| Got the full balance → yes | Records the remaining balance as paid |

Mixed speech works in every language: *"aaj full day kiya, seven hundred"* is understood the same as *"आज पूरा दिन किया, सात सौ"*.

**No microphone?** Use the tiles on Home, or Settings → **Type instead of speaking**.

## When things go wrong

| Situation | What the app does |
|---|---|
| Noise or a weak recognition (confidence below 0.6) | "Awaaz saaf nahi aayi, ek baar phir boliye." After two failed tries it opens the picture form with a number pad |
| Any amount | Always repeated with "Sahi hai?" before saving. On "nahi" it asks only for the amount again |
| A day's amount over ₹2,000 | "2,700 bola ya 700?" with both amounts as buttons |
| Mixed languages ("aaj site pe full day kiya, seven hundred") | Understood. Replies always come in the chosen language |
| Numbers said different ways | "saat sau", "700", "seven hundred", "साढ़े सात सौ", "dhai hazaar", "ସାତ ଶହ" all work |
| Missing amount | Asks only "Kitne rupaye?" |
| No site named | Uses the last site and says so |
| Same date logged twice | "Aaj ka din pehle hi likha hai. Doosri site thi?" |
| Mic tapped and nothing said | Stops after 7 seconds with a short hint, no error |
| Microphone blocked | Explains how to allow it, and opens the picture form |
| Odia recognition not available in this Chrome | Switches to Hindi recognition and says so |
| No internet | Picture forms, the record, the balance and the share card all keep working (the app is cached for offline use) |

## Money from more than one contractor

Workers often work for two or three contractors in the same month. Advances and payments can now be linked to a site:

- **By voice**: "Sharma ji se 500 liye", "aaj Gupta ji se 2000 mile", "got 2,000 from Gupta ji". A name said slightly differently ("Sharma", "sharma ji") is matched to the site already in the book. "Thekedar se 500 liye" stays unlinked, because it names no one.
- **In the forms**: advance and payment forms have an optional "from which site?" row.
- **In the Record tab**: each site shows its own balance. Money not linked to any site is listed on its own line, so the per-site figures never hide it, and the lines always add up to the overall balance.

## Built for the phones these workers have

- **Installable**: on Android Chrome, "Add to home screen" installs it like an app (manifest, icons and a service worker are included). After the first visit it opens without internet.
- **Large text** option, high-contrast light and dark themes (follows the phone, or switch by hand), and screens that work down to 360px wide.
- **Four languages, two scripts**: Hindi, Bhojpuri and Odia can show their own script or the same words in English letters; English is a full language of its own, for workers who read English or are more comfortable with it.
- **Voice speed** control, and every reply is spoken as well as shown with icons.

## How it works

```
 tap mic ──► Chrome speech recognition (hi-IN / or-IN / en-IN) ──► transcript + confidence
             stops on its own after a pause                        │
                                     src/lib/parser.js  ◄──────────┘
                     rule-based understanding, returns the Round 1 JSON:
     { intent, date, site, day_type, amount, confidence }
                                                                   │
                                     src/lib/engine.js  ◄──────────┘
             conversation rules: confirm, ask only the missing piece,
          duplicates, big-amount check, undo, settle, fallback after 2 misses
                         │                              │
              src/lib/ledger.js                 src/lib/messages.js
        entries in localStorage,         replies in Hindi, Bhojpuri, Odia
        balance = earned − advances      and English (own script or English letters)
        − payments                                      │
                                                src/lib/speech.js
                                       browser voice speaks the reply
```

- **Understanding** (`parser.js`, `numbers.js`, `translit.js`): Devanagari, Odia script and English letters are all reduced to one spelling-tolerant form, so a single keyword list covers *पूरा / poora / pura / ପୂରା / full*. Spoken amounts are turned into numbers, including *dedh*, *dhai*, *saadhe* and *fifteen hundred*.
- **Odia voice without an Odia voice installed**: Odia and Devanagari share the same Unicode layout, so Odia text is converted letter by letter and read by the Hindi voice.
- **Privacy**: entries never leave the phone. The record stays private until the worker shares the card.

## What it depends on

| Service | Cost | If it gets costly or stops working |
|---|---|---|
| Chrome's built-in speech recognition | Free, no key, needs internet | The picture forms and number pad record everything without voice |
| The browser's built-in voices | Free | Text with icons is shown under every voice note |
| Hosting | A static site; any free static host works | It is cached on the phone after the first visit |

There are no paid APIs. A later version can add an Indian-language speech service (for example Sarvam or Bhashini) for better Bhojpuri and Odia recognition, behind the same parser and engine.

## Tests

```bash
npm test
```

40 tests cover the full Round 1 voice flow with its exact numbers, at least five sentences per language (Hindi, Bhojpuri, Odia, English, Hinglish), the full flow again in English, a check that every screen label and reply exists in all four languages, money linked to sites by voice, the site-wise split adding up to the balance, the graph data, spoken numbers, the ₹2,000 check, duplicates, missing pieces, settle-up, help and the picture-form fallback.

## Project structure

```
docker-compose.yml   one-command start (nginx on port 8080)
Dockerfile           builds the app with Node, serves it with nginx
nginx.conf           caching, gzip, microphone permission header
public/              icons, web app manifest, service worker (offline)
src/
  App.jsx            screens, tap-to-speak, replies, speech
  components/
    LanguagePicker   first screen, each language speaks its name
    Onboarding       four-step guide + name, wage and mic setup
    Shell            sidebar (laptop), top bar, bottom tabs with mic button
    HomeScreen       balance, week strip, action tiles, examples, recent
    ChatScreen       voice-note conversation and quick buttons
    HistoryScreen    totals, graph, site split, record by week, filters, settle up
    Insights         earnings graph and site-wise split
    HelpScreen       how to use, examples to hear or try, questions
    VoiceOverlay     listening screen with live words and sound ring
    ReplyPanel       the app's reply over any screen
    EntrySheet       picture forms: work, advance, payment, edit, delete
    SummarySheet     the share card
    Settings         name, wage, language, script, theme, text size, voice
  lib/
    parser.js        rule-based understanding (spec JSON)
    numbers.js       spoken numbers in three languages
    translit.js      Devanagari / Odia / Roman matching
    engine.js        conversation rules
    ledger.js        entries, totals, balance, daily graph data, site split, demo week
    messages.js      every reply in Hindi, Bhojpuri, Odia and English
    strings.js       every screen label in four languages
    speech.js        tap-to-speak recognition with auto-stop, voices
    summaryCard.js   the shareable image card
  styles.css         the ledger look: cover, ruled paper, ink, stamp; light and night
```

## Known limits

- The Bhojpuri and Odia lines were written for this prototype and need a native speaker's review.
- Chrome sends audio to Google's speech service, so voice input needs internet. Odia recognition depends on Chrome supporting `or-IN`; if it doesn't, the app uses Hindi recognition. English uses `en-IN` (Indian English).
- Voice quality depends on the voices installed on the phone or computer. Most Android phones and Windows PCs include a Hindi and an English voice.
