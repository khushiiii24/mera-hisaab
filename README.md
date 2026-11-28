<div align="center">

# 📒 Mera Hisaab

### Bolo, aur hisaab likh jaaye. *Speak, and your wage record writes itself.*

A voice-first wage ledger for India's daily-wage construction workers.<br>
Speak in **Hindi, Bhojpuri, Odia or English**. No typing, no reading needed, no sign-up, no internet bill.

**[▶ Open the live app](https://meraa-hisaab.vercel.app/)** &nbsp;·&nbsp; [Run it yourself](#-run-it-yourself) &nbsp;·&nbsp; [How it works](#-how-it-works-inside)

![No API keys](https://img.shields.io/badge/API%20keys-none%20needed-2a6a48)
![Languages](https://img.shields.io/badge/languages-Hindi%20%C2%B7%20Bhojpuri%20%C2%B7%20Odia%20%C2%B7%20English-9e1b32)
![Docker](https://img.shields.io/badge/docker%20compose-one%20command-2b4e8c)
![Offline](https://img.shields.io/badge/works-offline%20(PWA)-a86c0c)
![Tests](https://img.shields.io/badge/tests-40%20passing-2a6a48)

<img src="docs/laptop.jpg" alt="Mera Hisaab on a laptop: the balance written as a ledger sum, the week's attendance, action buttons and example sentences" width="900">

</div>

---

## 🧱 The problem

Rameshji lays bricks on two or three sites a month. His contractor keeps a register; **Rameshji keeps nothing.** At the end of the week:

- he can't remember which days he worked, or for whom,
- advances taken from the contractor get forgotten or argued over,
- and when he is paid less than he's owed, he has no proof.

Most ledger apps assume he can read, type and pay for data. Many workers can't comfortably do any of these. But **everyone can speak**, and almost everyone has a cheap Android phone with WhatsApp.

## 💡 The idea

**Mera Hisaab is the worker's own *bahi-khata* (ledger book), filled in by voice.**

> 🗣️ *"Aaj Sharma ji ki site pe poora din kiya, 700 rupaye."*
>
> 📒 *"Aaj Sharma ji ki site, poora din, 700 rupaye. Sahi hai?"* &nbsp;→ 🗣️ *"Haan"* &nbsp;→ 📒 **पक्का** *(stamped and saved)*

Every amount is read back before it is saved. The balance is always one tap, or one question, away. When there's a dispute, he sends a dated **ledger card** to the contractor on WhatsApp.

---

## 📱 How to use it (3 steps)

| | Step | What happens |
|:-:|---|---|
| **1** | **Tap the red mic once** | It listens. No need to hold the button. It stops by itself when you pause. On a laptop, press `Space`. |
| **2** | **Say it in your own words** | *"Thekedar se 500 liye"*, *"Aaj aadha din kiya"*, *"Kitna banta hai?"*. Your words appear on screen as handwriting while you speak. |
| **3** | **Confirm** | The app repeats the amount and asks *"Sahi hai?"*. Say **haan** (or tap ✓) and it's stamped **पक्का**. Say **nahi** and it asks only for the amount again. |

<div align="center">
<img src="docs/phone-flow.jpg" alt="Phone screens: choosing a language, the home ledger, the listening screen with handwritten words, and a saved reply with the पक्का stamp" width="900">
<br><sub>Choose a language → home ledger → listening → saved with a stamp</sub>
</div>

### 🗣️ Things you can say

| To do this | Say (Hindi) | Or in English |
|---|---|---|
| Log a work day | *Aaj Sharma ji ki site pe poora din kiya, 700 rupaye* | *Today I worked a full day at Sharma ji's site, 700 rupees* |
| Log a half day | *Aaj aadha din kiya* | *Worked half day today* |
| Advance taken | *Thekedar se 500 liye* / *Sharma ji se 500 liye* | *Took 500 advance from the contractor* |
| Payment received | *Aaj 2,000 mile* | *Got 2,000 today* |
| Ask the balance | *Kitna banta hai?* | *How much do I get?* |
| Send the card | *Hisaab bhejo* | *Send my record* |
| Undo a mistake | *Galat hai, kaat do* | *Wrong, delete it* |
| Settle up | *Poora hisaab mil gaya* | *Got the full balance* |
| Get help | *Madad* | *Help* |

The same sentences work in **Bhojpuri** (*केतना बनत बा?*) and **Odia** (*ମୋର କେତେ ବାକି ଅଛି?*), and in any mix: *"aaj full day kiya, seven hundred"* works too.

> **Don't want to speak?** Every action also has a big picture button with a number pad. Nothing *requires* voice.

---

## ✨ What's inside

<table>
<tr>
<td width="50%" valign="top">

**🏠 Home**
- Balance written as a **ledger sum**: earned − advances − payments, with the total double-underlined
- This week as an **attendance row** with handwritten ✓ and ½
- 4 big buttons: work, advance, payment, send
- Example sentences you can **hear** or **try** with one tap

**📊 Record**
- **Earnings graph** for the last 7–14 days, with the daily wage as a dashed line
- **Site-wise split**: what each contractor owes, what he has paid, and what's still due
- Every entry by week. Tap any entry to edit or delete it
- **Settle up** in one tap

</td>
<td width="50%" valign="top">

**💬 Chat**
- The whole conversation as WhatsApp-style voice notes, each one replayable

**❓ Help**
- 3-step guide, examples grouped by task, common questions, replay the intro

**📤 WhatsApp card**
- A dated ledger page: every entry, the sum, a rubber stamp

**⚙️ Built for real phones**
- Installable (PWA), **works offline** after the first visit
- Light & **night ledger** themes, large-text mode, voice speed
- Own script or English letters for Hindi, Bhojpuri and Odia

</td>
</tr>
</table>

<div align="center">
<img src="docs/record-and-card.jpg" alt="Record tab with the earnings graph and site-wise split, next to the shareable WhatsApp ledger card" width="760">
<br><sub>Record tab (graph and site-wise split) · the card sent on WhatsApp</sub>
</div>

---

## 🛡️ When things go wrong

Construction sites are noisy and accents vary. The app is designed for that.

| Situation | What the app does |
|---|---|
| 🔊 Noise / unclear voice (confidence < 0.6) | *"Awaaz saaf nahi aayi, ek baar phir boliye."* After **2 misses** it opens picture buttons and a number pad |
| 💰 Any amount | Always read back with *"Sahi hai?"* before saving |
| ❌ User says "nahi" | Asks **only** for the amount again, not the whole sentence |
| 🔢 Day amount over ₹2,000 | *"2,700 bola ya 700?"* with both amounts as buttons |
| 🏗️ No site mentioned | Uses the last site and says so |
| 📅 Same day logged twice | *"Aaj ka din pehle hi likha hai. Doosri site thi?"* |
| 🔇 Mic tapped, nothing said | Stops after 7 seconds with a gentle hint |
| 🎤 Mic blocked / 📶 no internet | Explains what to do; picture buttons keep working offline |
| 🔤 Numbers said any way | *saat sau · 700 · seven hundred · साढ़े सात सौ · dhai hazaar · ସାତ ଶହ* |

---

## 🎨 Design: his own *bahi-khata*

The contractor keeps a register. Now the worker has his own. The whole app is drawn as a ledger book:

- **Crimson cloth cover** for the language screen, guide and app bar, and **ruled paper with a red margin** for every page
- **Money is handwritten** in ink: green for what he earned, red for what he took
- A **rubber stamp** lands on every saved entry: **पक्का** · *Saved* · **बराबर** when settled
- The **mic is a wax seal**; while listening, your words appear as handwriting on a slip of paper
- **Two fonts only:** *Baloo* (with its Odia cut) for everything you read and tap, *Kalam* for handwritten money. Both are bundled, so no font is downloaded

<div align="center">
<img src="docs/night.jpg" alt="Night ledger theme: warm dark-brown pages with cream ink" width="680">
<br><sub>Night ledger theme</sub>
<br><br>
<img src="docs/english-forms-help.jpg" alt="English home, the payment form with number pad, and the help screen" width="680">
<br><sub>English · picture form with number pad · help screen</sub>
</div>

---

## 🚀 Run it yourself

**Option A: just open it** → **https://meraa-hisaab.vercel.app/** in **Google Chrome** (Android or laptop).

**Option B: Docker (one command)**

```bash
git clone https://github.com/khushiiii24/mera-hisaab.git
cd mera-hisaab
docker compose up --build
```

Then open **http://localhost:8080** in Chrome. **No API keys, no `.env`, nothing to configure.**

**Option C: Node (for development)**

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 40 tests
```

> **Browser note:** voice input uses Chrome's built-in speech recognition. Firefox doesn't support it, and Edge often refuses Indian languages. The mic works on `localhost` and on HTTPS (like the Vercel link).

### 🎬 60-second demo script

A demo week is preloaded (3 days × ₹700 = **₹2,100**). Say these in order:

1. *"Aaj Sharma ji ki site pe poora din kiya, 700 rupaye"* → **haan** → balance **₹2,800**
2. *"Thekedar se 500 liye"* → **haan** → **₹2,300**
3. *"Aaj 2,000 mile"* → **haan** → **₹300**
4. *"Kitna banta hai?"* → the full sum is read out slowly
5. *"Hisaab bhejo"* → the WhatsApp card appears
6. *"Galat hai, kaat do"* → **haan** → the last entry is removed

**Settings → Reset demo** brings the demo week back anytime.

---

## ⚙️ How it works inside

```mermaid
flowchart LR
    A["🎤 Tap mic"] --> B["Chrome speech recognition<br/>hi-IN · or-IN · en-IN"]
    B -->|"words + confidence"| C["parser.js<br/>understands the sentence"]
    C -->|"{ intent, date, site,<br/>day_type, amount, confidence }"| D["engine.js<br/>conversation rules"]
    D -->|"confirm · ask only what's missing<br/>duplicate & ₹2,000 checks · undo"| E["ledger.js<br/>saved on the phone"]
    D --> F["messages.js<br/>reply in 4 languages"]
    F --> G["🔊 Phone's own voice<br/>speaks the reply"]
    E --> H["📊 Home · Record · 📤 Card"]
```

- **No AI API, no server.** Understanding is rule-based and runs in the browser. Devanagari, Odia script and English letters are all reduced to one spelling-tolerant form, so one keyword list covers *पूरा · poora · pura · ପୂରା · full*.
- **Spoken numbers** become digits: *dedh, dhai, saadhe, sava, fifteen hundred, ସାତ ଶହ*…
- **Odia with no Odia voice installed?** Odia and Devanagari share the same Unicode layout, so Odia text is converted letter by letter and read by the Hindi voice.
- **Private by design.** Entries live only in the phone's storage (`localStorage`). Nothing leaves the phone until the worker shares the card himself.

### 💸 What it depends on, and what if that changes

| Piece | Cost | If it becomes costly or stops working |
|---|---|---|
| Chrome speech recognition | Free, no key | Picture buttons and number pad do everything without voice. The parser can sit behind an Indian speech service (Bhashini / Sarvam) |
| Phone's built-in voices | Free | Every reply is also shown as text with icons |
| Hosting (Vercel / any static host) | Free tier | It's a static site; any host works, and it's cached on the phone after the first visit |

---

## 🗂️ Project structure

```
mera-hisaab/
├── docker-compose.yml      one-command start (nginx on port 8080)
├── Dockerfile              builds with Node, serves with nginx
├── public/                 icons, web-app manifest, service worker (offline)
├── docs/                   screenshots for this README
└── src/
    ├── App.jsx             screens, tap-to-speak, replies, speech
    ├── components/         Home, Chat, Record (+ graph & site split), Help,
    │                       voice overlay, reply slip, forms, settings, guide
    ├── lib/
    │   ├── parser.js       rule-based understanding → Round 1 JSON
    │   ├── numbers.js      spoken numbers in 4 languages
    │   ├── translit.js     Devanagari / Odia / Roman matching
    │   ├── engine.js       conversation rules (pure, unit-tested)
    │   ├── ledger.js       entries, balance, graph data, site split
    │   ├── messages.js     every reply, in 4 languages × 2 scripts
    │   ├── strings.js      every screen label, in 4 languages
    │   ├── speech.js       recognition with auto-stop, voices
    │   └── summaryCard.js  the WhatsApp ledger card
    └── styles.css          the ledger look, light & night
```

**Tests (40):** the full Round 1 voice flow with exact numbers, the same flow in English, sentences in every language plus Hinglish, spoken numbers, the ₹2,000 check, duplicates, money linked to sites by voice, site balances adding up, and a check that every label and reply exists in all four languages.

---

## 🧭 Known limits & next steps

- Bhojpuri and Odia lines were written for this prototype and **need review by native speakers**.
- Chrome's speech service needs internet, and Odia recognition depends on Chrome's `or-IN` support (it falls back to Hindi).
- **Next:** an Indian-language speech engine (Bhashini) for better Bhojpuri/Odia; a shared view for unions and NGOs; reminders at the end of the working day.

<div align="center">
<br>

**Made for Bharat 🇮🇳: for the hands that build it.**

*Scaler × Flow · Build for Bharat · Round 2*

</div>
