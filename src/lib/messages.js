// Everything Mera Hisaab says or shows, in Hindi, Bhojpuri, Odia and English.
// Each Indian language has a "native" script version (Devanagari / Odia) that
// is shown and spoken, and a "roman" version for people who read English
// letters. English has one version, used for both.
//
// Bhojpuri and Odia lines were written for this prototype and should be
// checked by native speakers before real use.

import { devaToOdia } from './translit.js';
import { daysBetween, fromIso, weekday } from './dates.js';

export const LANG_ORDER = ['hi', 'bho', 'or', 'en'];

export const LANG_META = {
  hi: { native: 'हिन्दी', roman: 'Hindi', glyph: 'अ', recog: 'hi-IN', script: 'deva' },
  bho: { native: 'भोजपुरी', roman: 'Bhojpuri', glyph: 'भो', recog: 'hi-IN', script: 'deva' },
  or: { native: 'ଓଡ଼ିଆ', roman: 'Odia', glyph: 'ଓ', recog: 'or-IN', script: 'odia' },
  en: { native: 'English', roman: 'English', sub: 'अंग्रेज़ी', glyph: 'A', recog: 'en-IN', script: 'latin' },
};

// English has no second script: it always shows the English text.
export const effectiveScript = (lang, script) => (lang === 'en' ? 'roman' : script);

export const CHOOSE_LANGUAGE = [
  { lang: 'hi', text: 'अपनी भाषा चुनिए' },
  { lang: 'bho', text: 'आपन भाषा चुनीं' },
  { lang: 'or', text: 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ' },
  { lang: 'en', text: 'Choose your language' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// --- Words -------------------------------------------------------------------

const WORDS = {
  hi: {
    native: {
      today: 'आज', yesterday: 'कल', dayBefore: 'परसों',
      weekdays: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
      full: 'पूरा दिन', half: 'आधा दिन', saadhe: 'साढ़े', dedh: 'डेढ़', aadha: 'आधा', rupees: 'रुपये',
    },
    roman: {
      today: 'Aaj', yesterday: 'Kal', dayBefore: 'Parson',
      weekdays: ['Ravivar', 'Somvar', 'Mangalvar', 'Budhvar', 'Guruvar', 'Shukravar', 'Shanivar'],
      full: 'poora din', half: 'aadha din', saadhe: 'saadhe', dedh: 'dedh', aadha: 'aadha', rupees: 'rupaye',
    },
  },
  bho: {
    native: {
      today: 'आज', yesterday: 'कल्ह', dayBefore: 'परसों',
      weekdays: ['एतवार', 'सोमार', 'मंगर', 'बुध', 'बियफे', 'सुक', 'सनिच्चर'],
      full: 'पूरा दिन', half: 'आधा दिन', saadhe: 'साढ़े', dedh: 'डेढ़', aadha: 'आधा', rupees: 'रुपया',
    },
    roman: {
      today: 'Aaj', yesterday: 'Kalh', dayBefore: 'Parson',
      weekdays: ['Etwar', 'Somar', 'Mangar', 'Budh', 'Biphe', 'Suk', 'Sanichar'],
      full: 'poora din', half: 'aadha din', saadhe: 'saadhe', dedh: 'dedh', aadha: 'aadha', rupees: 'rupaya',
    },
  },
  or: {
    native: {
      today: 'ଆଜି', yesterday: 'ଗତକାଲି', dayBefore: 'ପରଶୁ',
      weekdays: ['ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'],
      full: 'ପୂରା ଦିନ', half: 'ଅଧା ଦିନ', saadhe: 'ସାଢ଼େ', dedh: 'ଦେଢ଼', aadha: 'ଅଧା', rupees: 'ଟଙ୍କା',
    },
    roman: {
      today: 'Aaji', yesterday: 'Gatakali', dayBefore: 'Parashu',
      weekdays: ['Rabibar', 'Sombar', 'Mangalbar', 'Budhabar', 'Gurubar', 'Sukrabar', 'Sanibar'],
      full: 'pura dina', half: 'adha dina', saadhe: 'sadhe', dedh: 'dedha', aadha: 'adha', rupees: 'tanka',
    },
  },
};

const EN_WORDS = {
  today: 'Today', yesterday: 'Yesterday', dayBefore: 'Day before yesterday',
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  full: 'full day', half: 'half day', rupees: 'rupees',
  // "2½ days" is read out as "2 and a half".
  halfDays: (whole) => (whole ? `${whole} and a half` : 'half a'),
};
WORDS.en = { native: EN_WORDS, roman: EN_WORDS };

// --- UI labels ----------------------------------------------------------------

const LABELS = {
  hi: {
    native: {
      thisWeek: 'इस हफ्ते', days: 'दिन', earned: 'कमाई', advance: 'एडवांस', paid: 'पेमेंट', balance: 'बाकी',
      hold: 'दबाकर बोलिए', listening: 'सुन रहे हैं…', release: 'छोड़िए, भेज देंगे', tooShort: 'दबाकर रखिए और बोलिए',
      silence: 'दबाके बोलिए', pictures: 'तस्वीर दबाइए', fullDay: 'पूरा दिन', halfDay: 'आधा दिन', yes: 'हाँ', no: 'नहीं',
      amountTitle: 'कितने रुपये?', share: 'व्हाट्सऐप पे भेजो', download: 'फोटो सेव करो', close: 'बंद करो', start: 'शुरू करें',
      tapToHear: 'सुनने के लिए दबाइए', summaryFooter: 'हर दिन खुद लिखा गया हिसाब', owed: 'बाकी रुपये', work: 'काम',
      openCard: 'कार्ड देखिए', overpaid: 'ज़्यादा लिया', carry: 'पिछला बाकी',
    },
    roman: {
      thisWeek: 'Is hafte', days: 'Din', earned: 'Kamaai', advance: 'Advance', paid: 'Payment', balance: 'Baaki',
      hold: 'Dabaakar boliye', listening: 'Sun rahe hain…', release: 'Chhodiye, bhej denge', tooShort: 'Dabaakar rakhiye aur boliye',
      silence: 'Dabaake boliye', pictures: 'Tasveer dabaiye', fullDay: 'Poora din', halfDay: 'Aadha din', yes: 'Haan', no: 'Nahi',
      amountTitle: 'Kitne rupaye?', share: 'WhatsApp pe bhejo', download: 'Photo save karo', close: 'Band karo', start: 'Shuru karein',
      tapToHear: 'Sunne ke liye dabaiye', summaryFooter: 'Har din khud likha gaya hisaab', owed: 'Baaki rupaye', work: 'Kaam',
      openCard: 'Card dekhiye', overpaid: 'Zyada liya', carry: 'Pichhla baaki',
    },
  },
  bho: {
    native: {
      thisWeek: 'एह हफ्ता', days: 'दिन', earned: 'कमाई', advance: 'एडवांस', paid: 'पेमेंट', balance: 'बाकी',
      hold: 'दबा के बोलीं', listening: 'सुनत बानी…', release: 'छोड़ीं, भेज देब', tooShort: 'दबवले रहीं आ बोलीं',
      silence: 'दबा के बोलीं', pictures: 'फोटो दबाईं', fullDay: 'पूरा दिन', halfDay: 'आधा दिन', yes: 'हाँ', no: 'ना',
      amountTitle: 'केतना रुपया?', share: 'व्हाट्सऐप पर भेजीं', download: 'फोटो सेव करीं', close: 'बंद करीं', start: 'शुरू करीं',
      tapToHear: 'सुने खातिर दबाईं', summaryFooter: 'रोज खुद लिखल हिसाब', owed: 'बाकी रुपया', work: 'काम',
      openCard: 'कार्ड देखीं', overpaid: 'जादा लेहनी', carry: 'पहिले के बाकी',
    },
    roman: {
      thisWeek: 'Eh hafta', days: 'Din', earned: 'Kamaai', advance: 'Advance', paid: 'Payment', balance: 'Baaki',
      hold: 'Daba ke boleen', listening: 'Sunat baani…', release: 'Chhoreen, bhej deb', tooShort: 'Dabawale raheen aa boleen',
      silence: 'Daba ke boleen', pictures: 'Photo dabaeen', fullDay: 'Poora din', halfDay: 'Aadha din', yes: 'Haan', no: 'Na',
      amountTitle: 'Ketna rupaya?', share: 'WhatsApp par bhejeen', download: 'Photo save kareen', close: 'Band kareen', start: 'Shuru kareen',
      tapToHear: 'Sune khatir dabaeen', summaryFooter: 'Roj khud likhal hisaab', owed: 'Baaki rupaya', work: 'Kaam',
      openCard: 'Card dekheen', overpaid: 'Jaada lehni', carry: 'Pahile ke baaki',
    },
  },
  or: {
    native: {
      thisWeek: 'ଏହି ସପ୍ତାହ', days: 'ଦିନ', earned: 'ରୋଜଗାର', advance: 'ଆଡଭାନ୍ସ', paid: 'ପେମେଣ୍ଟ', balance: 'ବାକି',
      hold: 'ଦବାଇ କୁହନ୍ତୁ', listening: 'ଶୁଣୁଛି…', release: 'ଛାଡ଼ନ୍ତୁ, ପଠାଇଦେବି', tooShort: 'ଦବାଇ ରଖି କୁହନ୍ତୁ',
      silence: 'ଦବାଇ କୁହନ୍ତୁ', pictures: 'ଛବି ଦବାନ୍ତୁ', fullDay: 'ପୂରା ଦିନ', halfDay: 'ଅଧା ଦିନ', yes: 'ହଁ', no: 'ନା',
      amountTitle: 'କେତେ ଟଙ୍କା?', share: 'ହ୍ୱାଟସଆପରେ ପଠାନ୍ତୁ', download: 'ଫଟୋ ସେଭ କରନ୍ତୁ', close: 'ବନ୍ଦ କରନ୍ତୁ', start: 'ଆରମ୍ଭ କରନ୍ତୁ',
      tapToHear: 'ଶୁଣିବାକୁ ଦବାନ୍ତୁ', summaryFooter: 'ପ୍ରତିଦିନ ନିଜେ ଲେଖିଥିବା ହିସାବ', owed: 'ବାକି ଟଙ୍କା', work: 'କାମ',
      openCard: 'କାର୍ଡ ଦେଖନ୍ତୁ', overpaid: 'ଅଧିକ ନେଲେ', carry: 'ପୂର୍ବ ବାକି',
    },
    roman: {
      thisWeek: 'Ehi saptaha', days: 'Dina', earned: 'Rojagara', advance: 'Advance', paid: 'Payment', balance: 'Baki',
      hold: 'Dabai kuhantu', listening: 'Shunuchhi…', release: 'Chhadantu, pathaidebi', tooShort: 'Dabai rakhi kuhantu',
      silence: 'Dabai kuhantu', pictures: 'Chhabi dabantu', fullDay: 'Pura dina', halfDay: 'Adha dina', yes: 'Han', no: 'Na',
      amountTitle: 'Kete tanka?', share: 'WhatsApp re pathantu', download: 'Photo save karantu', close: 'Banda karantu', start: 'Arambha karantu',
      tapToHear: 'Shunibaku dabantu', summaryFooter: 'Pratidina nije lekhithiba hisab', owed: 'Baki tanka', work: 'Kama',
      openCard: 'Card dekhantu', overpaid: 'Adhika nele', carry: 'Purba baki',
    },
  },
};

const EN_LABELS = {
  thisWeek: 'This week', days: 'Days', earned: 'Earned', advance: 'Advance', paid: 'Payment', balance: 'Balance',
  hold: 'Tap and speak', listening: 'Listening…', release: 'Let go to send', tooShort: 'Tap and speak',
  silence: 'Tap and speak', pictures: 'Tap a picture', fullDay: 'Full day', halfDay: 'Half day', yes: 'Yes', no: 'No',
  amountTitle: 'How many rupees?', share: 'Send on WhatsApp', download: 'Save photo', close: 'Close', start: 'Start',
  tapToHear: 'Tap to hear', summaryFooter: 'Written down by the worker, day by day', owed: 'Still to get', work: 'Work',
  openCard: 'See card', overpaid: 'Took extra', carry: 'Earlier balance',
};
LABELS.en = { native: EN_LABELS, roman: EN_LABELS };

// --- Replies ------------------------------------------------------------------
// Each template gets resolved params (p) and formatters (f.n for money,
// f.d for day counts). Amounts are written as digits; voices read them out.

const T = {
  hi: {
    native: {
      welcome: (p) => `नमस्ते ${p.name} जी! काम के बाद नीचे का माइक दबाकर बोलिए, जैसे: आज शर्मा जी की साइट पे पूरा दिन किया, 700 रुपये।`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `साइट वही पिछली, ${p.site}। ${p.date}, ${p.dayType}, ${f.n(p.amount)} रुपये। सही है?`
          : `${p.date} ${p.site} की साइट, ${p.dayType}, ${f.n(p.amount)} रुपये। सही है?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `साइट वही पिछली, ${p.site}। ${p.date}` : `${p.date} ${p.site} की साइट`}, आधा दिन। रोज़ के ${f.n(p.rate)} का आधा, ${f.n(p.amount)} रुपये। सही है?`,
      savedWork: (p, f) => `लिख लिया। इस हफ्ते ${f.d(p.weekDays)} दिन, ${f.n(p.weekEarned)} रुपये।`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site || 'ठेकेदार'} से ${f.n(p.amount)} रुपये एडवांस। सही है?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} एडवांस लिख लिया। अब बाकी ${f.n(p.balance)}।`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपये मिले। सही है?`,
      savedPayment: (p, f) => `${f.n(p.amount)} पेमेंट लिख लिया। अब बाकी ${f.n(p.balance)} रुपये।`,
      askAmount: () => 'कितने रुपये?',
      askAmountAgain: () => 'ठीक है। कितने रुपये? सिर्फ रकम बोलिए।',
      askSite: () => 'किसकी साइट पे?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} बोला या ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} का दिन पहले ही लिखा है। दूसरी साइट थी?`,
      notSaved: () => 'ठीक है, नहीं लिखा।',
      kept: () => 'ठीक है, रहने दिया।',
      balance: (p, f) => [
        `इस हफ्ते ${f.d(p.days)} दिन काम।`,
        `कुल कमाई ${f.n(p.earned)} रुपये।`,
        `एडवांस ${f.n(p.advance)} रुपये।`,
        `पेमेंट ${f.n(p.paid)} रुपये।`,
        p.balance >= 0 ? `बाकी ${f.n(p.balance)} रुपये बनता है।` : `आपने ${f.n(-p.balance)} रुपये ज़्यादा ले लिए हैं।`,
      ],
      summaryReady: () => 'हिसाब का कार्ड तैयार है। व्हाट्सऐप पे भेजने के लिए बटन दबाइए।',
      confirmUndo: (p) => `आखिरी एंट्री: ${p.entry}। काट दूँ?`,
      undone: (p, f) => `काट दिया। अब बाकी ${f.n(p.balance)} रुपये।`,
      nothingToUndo: () => 'काटने के लिए कुछ नहीं है।',
      unclear: () => 'आवाज़ साफ नहीं आई, एक बार फिर बोलिए।',
      fallback: () => 'कोई बात नहीं। नीचे तस्वीर वाले बटन दबाइए।',
      micDenied: () => 'माइक की इजाज़त नहीं मिली। ऊपर पता वाली पट्टी में ताले पे दबाकर माइक चालू कीजिए।',
      noSpeech: () => 'इस ब्राउज़र में आवाज़ से लिखना नहीं चलता। Chrome में खोलिए, या नीचे तस्वीर वाले बटन दबाइए।',
      network: () => 'इंटरनेट नहीं मिला। नीचे तस्वीर वाले बटन से लिखिए।',
      confirmSettle: (p, f) => `पूरा बाकी ${f.n(p.amount)} रुपये मिल गया? सही है?`,
      savedSettle: () => 'हिसाब बराबर हो गया। अब कुछ बाकी नहीं।',
      nothingToSettle: () => 'अभी कुछ बाकी नहीं है।',
      updated: (p, f) => `बदल दिया। अब बाकी ${f.n(p.balance)} रुपये।`,
      helpIntro: () => [
        'आप ऐसे बोल सकते हैं।',
        'काम लिखने के लिए: आज शर्मा जी की साइट पे पूरा दिन किया, 700 रुपये।',
        'एडवांस के लिए: ठेकेदार से 500 लिए।',
        'हिसाब पूछने के लिए: कितना बनता है?',
        'कार्ड के लिए: हिसाब भेजो।',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} रुपये`,
      entryAdvance: (p, f) => `${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपये एडवांस`,
      entryPayment: (p, f) => `${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपये पेमेंट`,
    },
    roman: {
      welcome: (p) => `Namaste ${p.name} ji! Kaam ke baad neeche ka mic dabaakar boliye, jaise: Aaj Sharma ji ki site pe poora din kiya, 700 rupaye.`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `Site wahi pichhli, ${p.site}. ${p.date}, ${p.dayType}, ${f.n(p.amount)} rupaye. Sahi hai?`
          : `${p.date} ${p.site} ki site, ${p.dayType}, ${f.n(p.amount)} rupaye. Sahi hai?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `Site wahi pichhli, ${p.site}. ${p.date}` : `${p.date} ${p.site} ki site`}, aadha din. Roz ke ${f.n(p.rate)} ka aadha, ${f.n(p.amount)} rupaye. Sahi hai?`,
      savedWork: (p, f) => `Likh liya. Is hafte ${f.d(p.weekDays)} din, ${f.n(p.weekEarned)} rupaye.`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site || 'Thekedar'} se ${f.n(p.amount)} rupaye advance. Sahi hai?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} advance likh liya. Ab baaki ${f.n(p.balance)}.`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaye mile. Sahi hai?`,
      savedPayment: (p, f) => `${f.n(p.amount)} payment likh liya. Ab baaki ${f.n(p.balance)} rupaye.`,
      askAmount: () => 'Kitne rupaye?',
      askAmountAgain: () => 'Theek hai. Kitne rupaye? Sirf rakam boliye.',
      askSite: () => 'Kiski site pe?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} bola ya ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} ka din pehle hi likha hai. Doosri site thi?`,
      notSaved: () => 'Theek hai, nahi likha.',
      kept: () => 'Theek hai, rehne diya.',
      balance: (p, f) => [
        `Is hafte ${f.d(p.days)} din kaam.`,
        `Kul kamaai ${f.n(p.earned)} rupaye.`,
        `Advance ${f.n(p.advance)} rupaye.`,
        `Payment ${f.n(p.paid)} rupaye.`,
        p.balance >= 0 ? `Baaki ${f.n(p.balance)} rupaye banta hai.` : `Aapne ${f.n(-p.balance)} rupaye zyada le liye hain.`,
      ],
      summaryReady: () => 'Hisaab ka card taiyaar hai. WhatsApp pe bhejne ke liye button dabaiye.',
      confirmUndo: (p) => `Aakhri entry: ${p.entry}. Kaat doon?`,
      undone: (p, f) => `Kaat diya. Ab baaki ${f.n(p.balance)} rupaye.`,
      nothingToUndo: () => 'Kaatne ke liye kuch nahi hai.',
      unclear: () => 'Awaaz saaf nahi aayi, ek baar phir boliye.',
      fallback: () => 'Koi baat nahi. Neeche tasveer wale button dabaiye.',
      micDenied: () => 'Mic ki ijaazat nahi mili. Upar address bar mein taale pe dabaakar mic chalu kijiye.',
      noSpeech: () => 'Is browser mein awaaz se likhna nahi chalta. Chrome mein kholiye, ya neeche tasveer wale button dabaiye.',
      network: () => 'Internet nahi mila. Neeche tasveer wale button se likhiye.',
      confirmSettle: (p, f) => `Poora baaki ${f.n(p.amount)} rupaye mil gaya? Sahi hai?`,
      savedSettle: () => 'Hisaab barabar ho gaya. Ab kuch baaki nahi.',
      nothingToSettle: () => 'Abhi kuch baaki nahi hai.',
      updated: (p, f) => `Badal diya. Ab baaki ${f.n(p.balance)} rupaye.`,
      helpIntro: () => [
        'Aap aise bol sakte hain.',
        'Kaam likhne ke liye: Aaj Sharma ji ki site pe poora din kiya, 700 rupaye.',
        'Advance ke liye: Thekedar se 500 liye.',
        'Hisaab poochhne ke liye: Kitna banta hai?',
        'Card ke liye: Hisaab bhejo.',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} rupaye`,
      entryAdvance: (p, f) => `${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaye advance`,
      entryPayment: (p, f) => `${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaye payment`,
    },
  },
  bho: {
    native: {
      welcome: (p) => `प्रणाम ${p.name} जी! काम के बाद नीचे के माइक दबा के बोलीं, जइसे: आज शर्मा जी के साइट पर पूरा दिन कइनी, 700 रुपया।`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `साइट उहे पहिले वाला, ${p.site}। ${p.date}, ${p.dayType}, ${f.n(p.amount)} रुपया। ठीक बा?`
          : `${p.date} ${p.site} के साइट पर ${p.dayType}, ${f.n(p.amount)} रुपया। ठीक बा?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `साइट उहे पहिले वाला, ${p.site}। ${p.date}` : `${p.date} ${p.site} के साइट पर`} आधा दिन। रोज के ${f.n(p.rate)} के आधा, ${f.n(p.amount)} रुपया। ठीक बा?`,
      savedWork: (p, f) => `लिख लेनी। एह हफ्ता ${f.d(p.weekDays)} दिन, ${f.n(p.weekEarned)} रुपया भइल।`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site || 'ठेकेदार'} से ${f.n(p.amount)} रुपया एडवांस। ठीक बा?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} एडवांस लिख लेनी। अब बाकी ${f.n(p.balance)}।`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपया मिलल। ठीक बा?`,
      savedPayment: (p, f) => `${f.n(p.amount)} पेमेंट लिख लेनी। अब बाकी ${f.n(p.balance)} रुपया।`,
      askAmount: () => 'केतना रुपया?',
      askAmountAgain: () => 'ठीक बा। केतना रुपया? खाली रकम बोलीं।',
      askSite: () => 'केकरा साइट पर?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} बोलनी कि ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} के दिन पहिले से लिखल बा। दोसर साइट रहे?`,
      notSaved: () => 'ठीक बा, ना लिखनी।',
      kept: () => 'ठीक बा, रहे देनी।',
      balance: (p, f) => [
        `एह हफ्ता ${f.d(p.days)} दिन काम।`,
        `कुल कमाई ${f.n(p.earned)} रुपया।`,
        `एडवांस ${f.n(p.advance)} रुपया।`,
        `पेमेंट ${f.n(p.paid)} रुपया।`,
        p.balance >= 0 ? `बाकी ${f.n(p.balance)} रुपया बनत बा।` : `रउआ ${f.n(-p.balance)} रुपया जादा ले लेले बानी।`,
      ],
      summaryReady: () => 'हिसाब के कार्ड तइयार बा। व्हाट्सऐप पर भेजे खातिर बटन दबाईं।',
      confirmUndo: (p) => `आखिरी एंट्री: ${p.entry}। काट दीं?`,
      undone: (p, f) => `काट देनी। अब बाकी ${f.n(p.balance)} रुपया।`,
      nothingToUndo: () => 'काटे खातिर कुछ नइखे।',
      unclear: () => 'आवाज साफ ना आइल, एक बेर फेर बोलीं।',
      fallback: () => 'कवनो बात ना। नीचे फोटो वाला बटन दबाईं।',
      micDenied: () => 'माइक के इजाजत ना मिलल। ऊपर पता वाला पट्टी में ताला पर दबा के माइक चालू करीं।',
      noSpeech: () => 'एह ब्राउज़र में आवाज से लिखल ना चले। Chrome में खोलीं, ना त नीचे फोटो वाला बटन दबाईं।',
      network: () => 'इंटरनेट ना मिलल। नीचे फोटो वाला बटन से लिखीं।',
      confirmSettle: (p, f) => `पूरा बाकी ${f.n(p.amount)} रुपया मिल गइल? ठीक बा?`,
      savedSettle: () => 'हिसाब बराबर हो गइल। अब कुछ बाकी नइखे।',
      nothingToSettle: () => 'अबहीं कुछ बाकी नइखे।',
      updated: (p, f) => `बदल देनी। अब बाकी ${f.n(p.balance)} रुपया।`,
      helpIntro: () => [
        'रउआ अइसे बोल सकीले।',
        'काम खातिर: आज शर्मा जी के साइट पर पूरा दिन कइनी, 700 रुपया।',
        'एडवांस खातिर: ठेकेदार से 500 लेहनी।',
        'हिसाब पूछे खातिर: केतना बनत बा?',
        'कार्ड खातिर: हिसाब भेज द।',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} रुपया`,
      entryAdvance: (p, f) => `${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपया एडवांस`,
      entryPayment: (p, f) => `${p.site ? `${p.site} से ` : ''}${f.n(p.amount)} रुपया पेमेंट`,
    },
    roman: {
      welcome: (p) => `Pranaam ${p.name} ji! Kaam ke baad neeche ke mic daba ke boleen, jaise: Aaj Sharma ji ke site par poora din kaini, 700 rupaya.`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `Site uhe pahile wala, ${p.site}. ${p.date}, ${p.dayType}, ${f.n(p.amount)} rupaya. Theek ba?`
          : `${p.date} ${p.site} ke site par ${p.dayType}, ${f.n(p.amount)} rupaya. Theek ba?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `Site uhe pahile wala, ${p.site}. ${p.date}` : `${p.date} ${p.site} ke site par`} aadha din. Roj ke ${f.n(p.rate)} ke aadha, ${f.n(p.amount)} rupaya. Theek ba?`,
      savedWork: (p, f) => `Likh leni. Eh hafta ${f.d(p.weekDays)} din, ${f.n(p.weekEarned)} rupaya bhail.`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site || 'Thekedar'} se ${f.n(p.amount)} rupaya advance. Theek ba?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} advance likh leni. Ab baaki ${f.n(p.balance)}.`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaya milal. Theek ba?`,
      savedPayment: (p, f) => `${f.n(p.amount)} payment likh leni. Ab baaki ${f.n(p.balance)} rupaya.`,
      askAmount: () => 'Ketna rupaya?',
      askAmountAgain: () => 'Theek ba. Ketna rupaya? Khaali rakam boleen.',
      askSite: () => 'Kekra site par?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} bolni ki ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} ke din pahile se likhal ba. Dosar site rahe?`,
      notSaved: () => 'Theek ba, na likhni.',
      kept: () => 'Theek ba, rahe deni.',
      balance: (p, f) => [
        `Eh hafta ${f.d(p.days)} din kaam.`,
        `Kul kamaai ${f.n(p.earned)} rupaya.`,
        `Advance ${f.n(p.advance)} rupaya.`,
        `Payment ${f.n(p.paid)} rupaya.`,
        p.balance >= 0 ? `Baaki ${f.n(p.balance)} rupaya banat ba.` : `Raua ${f.n(-p.balance)} rupaya jaada le lele baani.`,
      ],
      summaryReady: () => 'Hisaab ke card taiyaar ba. WhatsApp par bheje khatir button dabaeen.',
      confirmUndo: (p) => `Aakhiri entry: ${p.entry}. Kaat deen?`,
      undone: (p, f) => `Kaat deni. Ab baaki ${f.n(p.balance)} rupaya.`,
      nothingToUndo: () => 'Kaate khatir kuchh naikhe.',
      unclear: () => 'Awaaz saaf na aail, ek ber pher boleen.',
      fallback: () => 'Kawno baat na. Neeche photo wala button dabaeen.',
      micDenied: () => 'Mic ke ijaajat na milal. Upar address bar mein taala par daba ke mic chalu kareen.',
      noSpeech: () => 'Eh browser mein awaaz se likhal na chale. Chrome mein kholeen, na ta neeche photo wala button dabaeen.',
      network: () => 'Internet na milal. Neeche photo wala button se likheen.',
      confirmSettle: (p, f) => `Poora baaki ${f.n(p.amount)} rupaya mil gail? Theek ba?`,
      savedSettle: () => 'Hisaab barabar ho gail. Ab kuchh baaki naikhe.',
      nothingToSettle: () => 'Abahin kuchh baaki naikhe.',
      updated: (p, f) => `Badal deni. Ab baaki ${f.n(p.balance)} rupaya.`,
      helpIntro: () => [
        'Raua aise bol sakile.',
        'Kaam khatir: Aaj Sharma ji ke site par poora din kaini, 700 rupaya.',
        'Advance khatir: Thekedar se 500 lehni.',
        'Hisaab poochhe khatir: Ketna banat ba?',
        'Card khatir: Hisaab bhej da.',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} rupaya`,
      entryAdvance: (p, f) => `${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaya advance`,
      entryPayment: (p, f) => `${p.site ? `${p.site} se ` : ''}${f.n(p.amount)} rupaya payment`,
    },
  },
  or: {
    native: {
      welcome: (p) => `ନମସ୍କାର ${p.name}! କାମ ପରେ ତଳ ମାଇକ ଦବାଇ କୁହନ୍ତୁ, ଯେପରି: ଆଜି ଶର୍ମା ଜୀ ସାଇଟରେ ପୂରା ଦିନ କାମ କଲି, 700 ଟଙ୍କା।`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `ଆଗର ସାଇଟ, ${p.site}। ${p.date}, ${p.dayType}, ${f.n(p.amount)} ଟଙ୍କା। ଠିକ୍ ଅଛି?`
          : `${p.date} ${p.site} ସାଇଟରେ ${p.dayType}, ${f.n(p.amount)} ଟଙ୍କା। ଠିକ୍ ଅଛି?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `ଆଗର ସାଇଟ, ${p.site}। ${p.date}` : `${p.date} ${p.site} ସାଇଟରେ`} ଅଧା ଦିନ। ଦିନକର ${f.n(p.rate)}ର ଅଧା, ${f.n(p.amount)} ଟଙ୍କା। ଠିକ୍ ଅଛି?`,
      savedWork: (p, f) => `ଲେଖିଦେଲି। ଏହି ସପ୍ତାହରେ ${f.d(p.weekDays)} ଦିନ, ${f.n(p.weekEarned)} ଟଙ୍କା ହେଲା।`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site ? `${p.site}ଙ୍କଠୁ` : 'ଠିକାଦାରଙ୍କଠୁ'} ${f.n(p.amount)} ଟଙ୍କା ଆଡଭାନ୍ସ। ଠିକ୍ ଅଛି?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} ଆଡଭାନ୍ସ ଲେଖିଦେଲି। ଏବେ ବାକି ${f.n(p.balance)}।`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site}ଙ୍କଠୁ ` : ''}${f.n(p.amount)} ଟଙ୍କା ମିଳିଲା। ଠିକ୍ ଅଛି?`,
      savedPayment: (p, f) => `${f.n(p.amount)} ପେମେଣ୍ଟ ଲେଖିଦେଲି। ଏବେ ବାକି ${f.n(p.balance)} ଟଙ୍କା।`,
      askAmount: () => 'କେତେ ଟଙ୍କା?',
      askAmountAgain: () => 'ଠିକ୍ ଅଛି। କେତେ ଟଙ୍କା? କେବଳ ଟଙ୍କା କୁହନ୍ତୁ।',
      askSite: () => 'କାହାର ସାଇଟରେ?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} କହିଲେ ନା ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} ଦିନ ଆଗରୁ ଲେଖା ହୋଇଛି। ଅନ୍ୟ ସାଇଟ ଥିଲା କି?`,
      notSaved: () => 'ଠିକ୍ ଅଛି, ଲେଖିଲି ନାହିଁ।',
      kept: () => 'ଠିକ୍ ଅଛି, ରହିଲା।',
      balance: (p, f) => [
        `ଏହି ସପ୍ତାହରେ ${f.d(p.days)} ଦିନ କାମ।`,
        `ମୋଟ ରୋଜଗାର ${f.n(p.earned)} ଟଙ୍କା।`,
        `ଆଡଭାନ୍ସ ${f.n(p.advance)} ଟଙ୍କା।`,
        `ପେମେଣ୍ଟ ${f.n(p.paid)} ଟଙ୍କା।`,
        p.balance >= 0 ? `ବାକି ${f.n(p.balance)} ଟଙ୍କା ପାଇବାର ଅଛି।` : `ଆପଣ ${f.n(-p.balance)} ଟଙ୍କା ଅଧିକ ନେଇଛନ୍ତି।`,
      ],
      summaryReady: () => 'ହିସାବ କାର୍ଡ ତିଆରି। ହ୍ୱାଟସଆପରେ ପଠାଇବାକୁ ବଟନ ଦବାନ୍ତୁ।',
      confirmUndo: (p) => `ଶେଷ ଏଣ୍ଟ୍ରି: ${p.entry}। କାଟିଦେବି?`,
      undone: (p, f) => `କାଟିଦେଲି। ଏବେ ବାକି ${f.n(p.balance)} ଟଙ୍କା।`,
      nothingToUndo: () => 'କାଟିବାକୁ କିଛି ନାହିଁ।',
      unclear: () => 'ସ୍ୱର ସଫା ଆସିଲା ନାହିଁ, ଆଉ ଥରେ କୁହନ୍ତୁ।',
      fallback: () => 'କିଛି ଅସୁବିଧା ନାହିଁ। ତଳେ ଛବି ବଟନ ଦବାନ୍ତୁ।',
      micDenied: () => 'ମାଇକ ଅନୁମତି ମିଳିଲା ନାହିଁ। ଉପରେ ଠିକଣା ପଟିରେ ତାଲା ଉପରେ ଦବାଇ ମାଇକ ଚାଲୁ କରନ୍ତୁ।',
      noSpeech: () => 'ଏହି ବ୍ରାଉଜରରେ ସ୍ୱରରେ ଲେଖା ଚାଲେ ନାହିଁ। Chrome ରେ ଖୋଲନ୍ତୁ, କିମ୍ବା ତଳେ ଛବି ବଟନ ଦବାନ୍ତୁ।',
      network: () => 'ଇଣ୍ଟରନେଟ ମିଳିଲା ନାହିଁ। ତଳେ ଛବି ବଟନରେ ଲେଖନ୍ତୁ।',
      confirmSettle: (p, f) => `ପୂରା ବାକି ${f.n(p.amount)} ଟଙ୍କା ମିଳିଗଲା? ଠିକ୍ ଅଛି?`,
      savedSettle: () => 'ହିସାବ ବରାବର ହେଲା। ଏବେ କିଛି ବାକି ନାହିଁ।',
      nothingToSettle: () => 'ଏବେ କିଛି ବାକି ନାହିଁ।',
      updated: (p, f) => `ବଦଳାଇଦେଲି। ଏବେ ବାକି ${f.n(p.balance)} ଟଙ୍କା।`,
      helpIntro: () => [
        'ଆପଣ ଏମିତି କହିପାରିବେ।',
        'କାମ ପାଇଁ: ଆଜି ଶର୍ମା ଜୀ ସାଇଟରେ ପୂରା ଦିନ କାମ କଲି, 700 ଟଙ୍କା।',
        'ଆଡଭାନ୍ସ ପାଇଁ: ଠିକାଦାରଙ୍କଠୁ 500 ନେଲି।',
        'ହିସାବ ପଚାରିବାକୁ: ମୋର କେତେ ବାକି ଅଛି?',
        'କାର୍ଡ ପାଇଁ: ହିସାବ ପଠାଅ।',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} ଟଙ୍କା`,
      entryAdvance: (p, f) => `${p.site ? `${p.site}ଙ୍କଠୁ ` : ''}${f.n(p.amount)} ଟଙ୍କା ଆଡଭାନ୍ସ`,
      entryPayment: (p, f) => `${p.site ? `${p.site}ଙ୍କଠୁ ` : ''}${f.n(p.amount)} ଟଙ୍କା ପେମେଣ୍ଟ`,
    },
    roman: {
      welcome: (p) => `Namaskar ${p.name}! Kama pare tala mic dabai kuhantu, jepari: Aaji Sharma ji site re pura dina kama kali, 700 tanka.`,
      confirmWork: (p, f) =>
        p.siteAssumed
          ? `Aagara site, ${p.site}. ${p.date}, ${p.dayType}, ${f.n(p.amount)} tanka. Thik achhi?`
          : `${p.date} ${p.site} site re ${p.dayType}, ${f.n(p.amount)} tanka. Thik achhi?`,
      confirmHalfDefault: (p, f) =>
        `${p.siteAssumed ? `Aagara site, ${p.site}. ${p.date}` : `${p.date} ${p.site} site re`} adha dina. Dinakara ${f.n(p.rate)} ra adha, ${f.n(p.amount)} tanka. Thik achhi?`,
      savedWork: (p, f) => `Lekhideli. Ehi saptaha re ${f.d(p.weekDays)} dina, ${f.n(p.weekEarned)} tanka hela.`,
      confirmAdvance: (p, f) => `${p.dateNote}${p.site ? `${p.site} nka thu` : 'Thikadar nka thu'} ${f.n(p.amount)} tanka advance. Thik achhi?`,
      savedAdvance: (p, f) => `${f.n(p.amount)} advance lekhideli. Ebe baki ${f.n(p.balance)}.`,
      confirmPayment: (p, f) => `${p.date} ${p.site ? `${p.site} nka thu ` : ''}${f.n(p.amount)} tanka milila. Thik achhi?`,
      savedPayment: (p, f) => `${f.n(p.amount)} payment lekhideli. Ebe baki ${f.n(p.balance)} tanka.`,
      askAmount: () => 'Kete tanka?',
      askAmountAgain: () => 'Thik achhi. Kete tanka? Kebala tanka kuhantu.',
      askSite: () => 'Kahara site re?',
      bigAmountCheck: (p, f) => `${f.n(p.big)} kahile na ${f.n(p.small)}?`,
      duplicateDay: (p) => `${p.date} dina aagaru lekha hoichhi. Anya site thila ki?`,
      notSaved: () => 'Thik achhi, lekhili nahin.',
      kept: () => 'Thik achhi, rahila.',
      balance: (p, f) => [
        `Ehi saptaha re ${f.d(p.days)} dina kama.`,
        `Mota rojagara ${f.n(p.earned)} tanka.`,
        `Advance ${f.n(p.advance)} tanka.`,
        `Payment ${f.n(p.paid)} tanka.`,
        p.balance >= 0 ? `Baki ${f.n(p.balance)} tanka paibara achhi.` : `Apana ${f.n(-p.balance)} tanka adhika neichhanti.`,
      ],
      summaryReady: () => 'Hisab card tiari. WhatsApp re pathaibaku button dabantu.',
      confirmUndo: (p) => `Shesha entry: ${p.entry}. Katidebi?`,
      undone: (p, f) => `Katideli. Ebe baki ${f.n(p.balance)} tanka.`,
      nothingToUndo: () => 'Katibaku kichhi nahin.',
      unclear: () => 'Swara safa asila nahin, au thare kuhantu.',
      fallback: () => 'Kichhi asubidha nahin. Tale chhabi button dabantu.',
      micDenied: () => 'Mic anumati milila nahin. Upare address bar re tala upare dabai mic chalu karantu.',
      noSpeech: () => 'Ehi browser re swara re lekha chale nahin. Chrome re kholantu, kimba tale chhabi button dabantu.',
      network: () => 'Internet milila nahin. Tale chhabi button re lekhantu.',
      confirmSettle: (p, f) => `Pura baki ${f.n(p.amount)} tanka miligala? Thik achhi?`,
      savedSettle: () => 'Hisab barabar hela. Ebe kichhi baki nahin.',
      nothingToSettle: () => 'Ebe kichhi baki nahin.',
      updated: (p, f) => `Badalaideli. Ebe baki ${f.n(p.balance)} tanka.`,
      helpIntro: () => [
        'Apana emiti kahiparibe.',
        'Kama pain: Aaji Sharma ji site re pura dina kama kali, 700 tanka.',
        'Advance pain: Thikadar nka thu 500 neli.',
        'Hisab pacharibaku: Mora kete baki achhi?',
        'Card pain: Hisab pathao.',
      ],
      entryWork: (p, f) => `${p.date} ${p.site}, ${p.dayType}, ${f.n(p.amount)} tanka`,
      entryAdvance: (p, f) => `${p.site ? `${p.site} nka thu ` : ''}${f.n(p.amount)} tanka advance`,
      entryPayment: (p, f) => `${p.site ? `${p.site} nka thu ` : ''}${f.n(p.amount)} tanka payment`,
    },
  },
};

// English: short, plain sentences, written to be read out by an Indian English voice.
const dayWord = (n) => (n === 1 || n === 0.5 ? 'day' : 'days');
const EN_T = {
  welcome: (p) => `Hello ${p.name}! After work, tap the mic below and speak. For example: Today I worked a full day at Sharma ji's site, 700 rupees.`,
  confirmWork: (p, f) =>
    p.siteAssumed
      ? `Same site as last time, ${p.site}. ${p.date}, ${p.dayType}, ${f.n(p.amount)} rupees. Is that right?`
      : `${p.date}, ${p.site}'s site, ${p.dayType}, ${f.n(p.amount)} rupees. Is that right?`,
  confirmHalfDefault: (p, f) =>
    `${p.siteAssumed ? `Same site as last time, ${p.site}. ${p.date}` : `${p.date}, ${p.site}'s site`}, half day. Half of your daily ${f.n(p.rate)} is ${f.n(p.amount)} rupees. Is that right?`,
  savedWork: (p, f) => `Saved. This week, ${f.d(p.weekDays)} ${dayWord(p.weekDays)}, ${f.n(p.weekEarned)} rupees.`,
  confirmAdvance: (p, f) => `${p.dateNote}${p.dateNote ? 'an' : 'An'} advance of ${f.n(p.amount)} rupees from ${p.site || 'the contractor'}. Is that right?`,
  savedAdvance: (p, f) => `Saved the ${f.n(p.amount)} advance. You still have to get ${f.n(p.balance)}.`,
  confirmPayment: (p, f) => `${p.date}, you got ${f.n(p.amount)} rupees${p.site ? ` from ${p.site}` : ''}. Is that right?`,
  savedPayment: (p, f) => `Saved the ${f.n(p.amount)} payment. You still have to get ${f.n(p.balance)} rupees.`,
  askAmount: () => 'How many rupees?',
  askAmountAgain: () => 'Okay. How many rupees? Just say the amount.',
  askSite: () => 'Which site?',
  bigAmountCheck: (p, f) => `Did you say ${f.n(p.big)} or ${f.n(p.small)}?`,
  duplicateDay: (p) => `${p.date}'s work is already saved. Was this a different site?`,
  notSaved: () => 'Okay, not saved.',
  kept: () => 'Okay, I kept it.',
  balance: (p, f) => [
    `This week, ${f.d(p.days)} ${dayWord(p.days)} of work.`,
    `Total earned, ${f.n(p.earned)} rupees.`,
    `Advance, ${f.n(p.advance)} rupees.`,
    `Payment, ${f.n(p.paid)} rupees.`,
    p.balance >= 0 ? `You still have to get ${f.n(p.balance)} rupees.` : `You have taken ${f.n(-p.balance)} rupees extra.`,
  ],
  summaryReady: () => 'Your record card is ready. Tap the button to send it on WhatsApp.',
  confirmUndo: (p) => `Last entry: ${p.entry}. Delete it?`,
  undone: (p, f) => `Deleted. You still have to get ${f.n(p.balance)} rupees.`,
  nothingToUndo: () => 'There is nothing to delete.',
  unclear: () => "I couldn't hear that clearly. Please say it once more.",
  fallback: () => 'No problem. Tap the picture buttons below.',
  micDenied: () => 'The microphone is blocked. Tap the lock in the address bar at the top and turn the microphone on.',
  noSpeech: () => "Speaking doesn't work in this browser. Open the app in Chrome, or tap the picture buttons below.",
  network: () => 'No internet. Use the picture buttons below to save.',
  confirmSettle: (p, f) => `Did you get the full ${f.n(p.amount)} rupees still owed? Is that right?`,
  savedSettle: () => 'Account settled. Nothing is left to get.',
  nothingToSettle: () => 'Nothing is left to get right now.',
  updated: (p, f) => `Changed. You still have to get ${f.n(p.balance)} rupees.`,
  helpIntro: () => [
    'You can say things like this.',
    "To save work: Today I worked a full day at Sharma ji's site, 700 rupees.",
    'For an advance: Took 500 advance from the contractor.',
    'To ask what you are owed: How much do I get?',
    'For the card: Send my record.',
  ],
  entryWork: (p, f) => `${p.date}, ${p.site}, ${p.dayType}, ${f.n(p.amount)} rupees`,
  entryAdvance: (p, f) => `${f.n(p.amount)} rupees advance${p.site ? ` from ${p.site}` : ''}`,
  entryPayment: (p, f) => `${f.n(p.amount)} rupees payment${p.site ? ` from ${p.site}` : ''}`,
};
T.en = { native: EN_T, roman: EN_T };

export const EXAMPLES = {
  hi: [
    { native: 'आज शर्मा जी की साइट पे पूरा दिन किया, 700 रुपये', roman: 'Aaj Sharma ji ki site pe poora din kiya, 700 rupaye' },
    { native: 'आज आधा दिन किया', roman: 'Aaj aadha din kiya' },
    { native: 'ठेकेदार से 500 लिए', roman: 'Thekedar se 500 liye' },
    { native: 'आज 2,000 मिले', roman: 'Aaj 2,000 mile' },
    { native: 'कितना बनता है?', roman: 'Kitna banta hai?' },
    { native: 'हिसाब भेजो', roman: 'Hisaab bhejo' },
    { native: 'गलत है, काट दो', roman: 'Galat hai, kaat do' },
    { native: 'पूरा हिसाब मिल गया', roman: 'Poora hisaab mil gaya' },
  ],
  bho: [
    { native: 'आज शर्मा जी के साइट पर पूरा दिन कइनी, 700 रुपया', roman: 'Aaj Sharma ji ke site par poora din kaini, 700 rupaya' },
    { native: 'आज आधा दिन कइनी', roman: 'Aaj aadha din kaini' },
    { native: 'ठेकेदार से 500 लेहनी', roman: 'Thekedar se 500 lehni' },
    { native: 'आज 2,000 मिलल', roman: 'Aaj 2,000 milal' },
    { native: 'केतना बनत बा?', roman: 'Ketna banat ba?' },
    { native: 'हिसाब भेज द', roman: 'Hisaab bhej da' },
    { native: 'गलत बा, काट द', roman: 'Galat ba, kaat da' },
    { native: 'पूरा हिसाब मिल गइल', roman: 'Poora hisaab mil gail' },
  ],
  or: [
    { native: 'ଆଜି ଶର୍ମା ଜୀ ସାଇଟରେ ପୂରା ଦିନ କାମ କଲି, 700 ଟଙ୍କା', roman: 'Aaji Sharma ji site re pura dina kama kali, 700 tanka' },
    { native: 'ଆଜି ଅଧା ଦିନ କାମ କଲି', roman: 'Aaji adha dina kama kali' },
    { native: 'ଠିକାଦାରଙ୍କଠୁ 500 ନେଲି', roman: 'Thikadar nka thu 500 neli' },
    { native: 'ଆଜି 2,000 ମିଳିଲା', roman: 'Aaji 2,000 milila' },
    { native: 'ମୋର କେତେ ବାକି ଅଛି?', roman: 'Mora kete baki achhi?' },
    { native: 'ହିସାବ ପଠାଅ', roman: 'Hisab pathao' },
    { native: 'ଭୁଲ ହେଲା, କାଟିଦିଅ', roman: 'Bhul hela, katidia' },
    { native: 'ସବୁ ଟଙ୍କା ମିଳିଗଲା', roman: 'Sabu tanka miligala' },
  ],
  en: [
    "Today I worked a full day at Sharma ji's site, 700 rupees",
    'Worked half day today',
    'Took 500 advance from the contractor',
    'Got 2,000 today',
    'How much do I get?',
    'Send my record',
    'Wrong, delete it',
    'Got the full balance',
  ].map((text) => ({ native: text, roman: text })),
};

// Examples grouped by task, for the help screen.
export const HELP_GROUPS = [
  { key: 'gWork', icon: 'brick', pick: [0, 1] },
  { key: 'gAdvance', icon: 'advance', pick: [2] },
  { key: 'gPayment', icon: 'wallet', pick: [3, 7] },
  { key: 'gBalance', icon: 'rupee', pick: [4] },
  { key: 'gShare', icon: 'card', pick: [5] },
  { key: 'gUndo', icon: 'undo', pick: [6] },
];

// --- Rendering ---------------------------------------------------------------

export const formatMoney = (n) => Math.round(n).toLocaleString('en-IN');

function formatDays(x, w, speech) {
  if (Number.isInteger(x)) return String(x);
  const whole = Math.floor(x);
  if (!speech) return whole ? `${whole}½` : '½';
  if (w.halfDays) return w.halfDays(whole);
  if (whole === 0) return w.aadha;
  if (whole === 1) return w.dedh;
  return `${w.saadhe} ${whole}`;
}

export function dateLabel(iso, todayIso, w) {
  const diff = daysBetween(iso, todayIso);
  if (diff === 0) return w.today;
  if (diff === 1) return w.yesterday;
  if (diff === 2) return w.dayBefore;
  const d = fromIso(iso);
  if (diff > 0 && diff < 7) return w.weekdays[weekday(iso)];
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function shortDate(iso) {
  const d = fromIso(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function siteText(site, lang, script) {
  if (!site) return '';
  if (script === 'roman' || lang === 'en' || !site.deva) return site.roman;
  return lang === 'or' ? devaToOdia(site.deva) : site.deva;
}

export function words(lang, script) {
  return (WORDS[lang] ?? WORDS.hi)[script === 'roman' ? 'roman' : 'native'];
}

export function labels(lang, script) {
  return (LABELS[lang] ?? LABELS.hi)[script === 'roman' ? 'roman' : 'native'];
}

function entryText(lang, script, entry, todayIso, f) {
  const tpl = (T[lang] ?? T.hi)[script === 'roman' ? 'roman' : 'native'];
  const w = words(lang, script);
  const p = {
    date: dateLabel(entry.date, todayIso, w),
    site: siteText(entry.site, lang, script),
    dayType: entry.dayType ? w[entry.dayType] : '',
    amount: entry.amount,
  };
  if (entry.type === 'work') return tpl.entryWork(p, f);
  if (entry.type === 'advance') return tpl.entryAdvance(p, f);
  return tpl.entryPayment(p, f);
}

// Render a reply: returns a string, or an array of sentences for "balance".
export function render(lang, script, key, params = {}, { speech = false, today } = {}) {
  const S = script === 'roman' ? 'roman' : 'native';
  const tpl = (T[lang] ?? T.hi)[S][key];
  if (!tpl) return key;
  const w = words(lang, S);
  const f = { n: speech ? (x) => String(Math.round(x)) : formatMoney, d: (x) => formatDays(x, w, speech) };
  const todayIso = today ?? params.today;
  const dateText = params.date ? dateLabel(params.date, todayIso, w) : '';
  const p = {
    ...params,
    date: dateText,
    dateNote: params.date && daysBetween(params.date, todayIso) !== 0 ? `${dateText}, ` : '',
    site: siteText(params.site, lang, S),
    dayType: params.dayType ? w[params.dayType] : '',
    entry: params.entry ? entryText(lang, S, params.entry, todayIso, f) : '',
  };
  return tpl(p, f);
}

// Both scripts at once, as the speaker needs a Roman fallback.
export function renderBoth(lang, key, params, opts) {
  const native = render(lang, 'native', key, params, opts);
  const roman = render(lang, 'roman', key, params, opts);
  if (Array.isArray(native)) return native.map((n, i) => ({ native: n, roman: roman[i] }));
  return [{ native, roman }];
}
