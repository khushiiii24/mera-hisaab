// Draws the "Hisaab bhejo" card as a PNG on a canvas: dates, sites, amounts
// and the balance, in the worker's language. Then shares it through the
// phone's share sheet (WhatsApp on Android), or downloads it as a fallback.

import { computeStats, sortEntries } from './ledger.js';
import { labels as getLabels, words as getWords, siteText, shortDate, formatMoney } from './messages.js';
import { fromIso, weekday } from './dates.js';

const W = 1080;
const PAD = 64;
const MARGIN = 168; // the red double margin line
const RULE = 64; // ledger ruling
const C = {
  crimson: '#9E1B32',
  crimsonDeep: '#6C1022',
  crimsonBright: '#B0233B',
  gold: '#D4A03A',
  goldLight: '#F1D58B',
  paper: '#FBF8EF',
  rule: 'rgba(66,104,168,0.20)',
  margin: 'rgba(190,40,60,0.45)',
  ink: '#1E2A47',
  muted: '#5E6880',
  earn: '#2A6A48',
  debit: '#B3263A',
  blue: '#2B4E8C',
};

const BODY = (weight, size, odia) => `${weight} ${size}px ${odia ? '"Baloo Bhaina 2", "Baloo 2"' : '"Baloo 2", "Baloo Bhaina 2"'}, sans-serif`;
const HAND = (size) => `700 ${size}px "Kalam", "Baloo 2", cursive`;
const DISPLAY = (size, odia) => BODY(800, size, odia);

async function ensureFonts(odia) {
  if (!document.fonts?.load) return;
  const loads = [
    ...[500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${odia ? '"Baloo Bhaina 2"' : '"Baloo 2"'}`, odia ? 'ଓଡ଼ିଆ ହିସାବ 0123' : 'हिसाब Hisaab 0123')),
    document.fonts.load('700 40px "Kalam"', '₹0123456789 हिसाब'),
  ];
  await Promise.all(loads).catch(() => {});
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t}…`;
}

function doubleLine(ctx, x1, x2, y, color, width = 3, gap = 7) {
  ctx.fillStyle = color;
  ctx.fillRect(x1, y, x2 - x1, width);
  ctx.fillRect(x1, y + gap, x2 - x1, width);
}

// The worker's week as a page from his own ledger: cover band, ruled paper,
// the balance written as a sum, every entry on its line, and a dated stamp.
export async function drawSummaryCard({ entries, todayIso, name, lang, script, now = new Date() }) {
  const odia = lang === 'or' && script !== 'roman';
  await ensureFonts(odia);
  const L = getLabels(lang, script);
  const w = getWords(lang, script);
  const stats = computeStats(entries, todayIso);
  const from = stats.week.from;
  const weekEntries = sortEntries(entries).filter((e) => e.date >= from && e.date <= todayIso);
  const weekNet = stats.week.earned - stats.week.advance - stats.week.paid;
  const carry = stats.all.balance - weekNet;

  const coverH = 300;
  const sumLines = [
    ...(carry !== 0 ? [[L.carry, carry, carry >= 0 ? '+' : '−', C.muted]] : []),
    [L.earned, stats.week.earned, '+', C.earn],
    [L.advance, stats.week.advance, '−', C.debit],
    [L.paid, stats.week.paid, '−', C.debit],
  ];
  const sumTop = coverH + 40;
  const totalY = sumTop + sumLines.length * RULE + 40;
  const listTop = totalY + 230;
  const rowH = 92;
  const footH = 150;
  const H = Math.max(1350, listTop + weekEntries.length * rowH + 70 + footH);
  const footTop = H - footH;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Paper with ruling and the red double margin
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // Ruling: one line per row of the sum, then one per entry, so text sits on the lines.
  ctx.fillStyle = C.rule;
  for (let y = sumTop + RULE; y <= totalY + 128; y += RULE) ctx.fillRect(0, y, W, 2);
  ctx.fillRect(0, listTop, W, 2);
  for (let i = 1; i <= Math.max(weekEntries.length, 1); i++) ctx.fillRect(0, listTop + i * rowH, W, 2);
  ctx.fillStyle = C.margin;
  ctx.fillRect(MARGIN, coverH, 3, footTop - coverH);
  ctx.fillRect(MARGIN + 9, coverH, 3, footTop - coverH);
  ctx.fillStyle = '#EFEBE0';
  ctx.fillRect(0, footTop, W, footH);

  // Cover band: crimson cloth with a gold foil edge
  const g = ctx.createLinearGradient(0, 0, W, coverH);
  g.addColorStop(0, C.crimsonBright);
  g.addColorStop(0.55, C.crimson);
  g.addColorStop(1, C.crimsonDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, coverH);
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  for (let x = -coverH; x < W; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, coverH);
    ctx.lineTo(x + coverH, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(241,213,139,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, W - 44, coverH - 44);
  doubleLine(ctx, 0, W, coverH - 12, C.gold, 3, 8);

  // Tally mark in gold, then the title and the worker's name
  ctx.save();
  ctx.translate(PAD + 4, 58);
  ctx.strokeStyle = C.goldLight;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(8 + i * 13, 4);
    ctx.lineTo(8 + i * 13, 46);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.lineTo(58, 12);
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FBF8EF';
  ctx.font = DISPLAY(40, false);
  ctx.fillText('Mera Hisaab', PAD + 84, 96);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = DISPLAY(84, odia);
  ctx.fillText(fitText(ctx, name || '—', W - PAD * 2), PAD, 196);
  ctx.font = BODY(500, 32, false);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`${shortDate(from)} – ${shortDate(todayIso)} ${fromIso(todayIso).getFullYear()}`, PAD, 248);

  // The sum, line by line
  const amtX = W - PAD;
  sumLines.forEach(([label, value, sign, color], i) => {
    const y = sumTop + (i + 1) * RULE - 14;
    ctx.textAlign = 'center';
    ctx.fillStyle = sign === '−' ? C.debit : C.muted;
    ctx.font = HAND(46);
    if (sign === '−') ctx.fillText('−', MARGIN - 40, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = C.muted;
    ctx.font = BODY(600, 36, odia);
    ctx.fillText(fitText(ctx, label, 520), MARGIN + 36, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = HAND(50);
    ctx.fillText(formatMoney(Math.abs(value)), amtX, y);
  });
  ctx.fillStyle = C.ink;
  ctx.fillRect(W - PAD - 470, totalY - 16, 470, 4);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = BODY(800, 42, odia);
  ctx.fillText(stats.all.balance >= 0 ? L.owed : L.overpaid, MARGIN + 36, totalY + 84);
  ctx.save();
  ctx.translate(amtX, totalY + 96);
  ctx.rotate(-0.025);
  ctx.textAlign = 'right';
  ctx.fillStyle = stats.all.balance >= 0 ? C.ink : C.debit;
  ctx.font = HAND(124);
  const totalText = `₹${formatMoney(Math.abs(stats.all.balance))}`;
  ctx.fillText(totalText, 0, 0);
  const tw = ctx.measureText(totalText).width;
  doubleLine(ctx, -tw - 6, 6, 18, C.crimson, 4, 10);
  ctx.restore();

  // Entries: date in the margin, amount in ink
  let y = listTop;
  ctx.fillStyle = C.ink;
  ctx.font = DISPLAY(40, odia);
  ctx.textAlign = 'left';
  ctx.fillText(fitText(ctx, L.thisWeek, W - MARGIN - PAD), MARGIN + 36, y - 20);
  for (const e of weekEntries) {
    const d = fromIso(e.date);
    const base = y + 54;
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink;
    ctx.font = HAND(50);
    ctx.fillText(String(d.getDate()), MARGIN / 2 + 4, base - 4);
    ctx.fillStyle = C.muted;
    ctx.font = BODY(600, 22, false);
    ctx.fillText(shortDate(e.date).split(' ')[1], MARGIN / 2 + 4, base + 22);
    let desc;
    let amount;
    let color;
    if (e.type === 'work') {
      desc = `${siteText(e.site, lang, script)}, ${w[e.dayType]}`;
      amount = `+${formatMoney(e.amount)}`;
      color = C.earn;
    } else {
      desc = `${e.type === 'advance' ? L.advance : L.paid}${e.site ? `, ${siteText(e.site, lang, script)}` : ''}`;
      amount = `−${formatMoney(e.amount)}`;
      color = C.debit;
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = C.ink;
    ctx.font = BODY(600, 34, odia);
    ctx.fillText(fitText(ctx, desc, 560), MARGIN + 36, base);
    ctx.fillStyle = C.muted;
    ctx.font = BODY(500, 24, odia);
    ctx.fillText(fitText(ctx, w.weekdays[weekday(e.date)], 400), MARGIN + 36, base + 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = HAND(48);
    ctx.fillText(amount, W - PAD, base + 6);
    y += rowH;
  }

  // A dated rubber stamp, and the footer
  ctx.save();
  ctx.translate(W - PAD - 150, footTop + 30);
  ctx.rotate(-0.16);
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = C.earn;
  ctx.fillStyle = C.earn;
  ctx.lineWidth = 6;
  ctx.strokeRect(-150, -62, 300, 124);
  ctx.lineWidth = 2;
  ctx.strokeRect(-140, -52, 280, 104);
  ctx.textAlign = 'center';
  ctx.font = DISPLAY(44, false);
  ctx.fillText('Mera Hisaab', 0, -2);
  ctx.font = BODY(800, 28, false);
  ctx.fillText(`${shortDate(todayIso)} ${now.getFullYear()}`, 0, 36);
  ctx.restore();

  const fy = footTop + 66;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = C.ink;
  ctx.font = BODY(600, 30, odia);
  ctx.fillText(fitText(ctx, L.summaryFooter, W - PAD * 2 - 340), PAD, fy);
  ctx.fillStyle = C.muted;
  ctx.font = BODY(500, 24, false);
  ctx.fillText(`Mera Hisaab, ${now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`, PAD, fy + 36);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { blob, url: URL.createObjectURL(blob), width: W, height: H, stats };
}

export function summaryText({ entries, todayIso, name, lang }) {
  const stats = computeStats(entries, todayIso);
  const lines = sortEntries(entries)
    .filter((e) => e.date >= stats.week.from)
    .map((e) =>
      e.type === 'work'
        ? `${shortDate(e.date)}: ${siteText(e.site, lang, 'roman')}, ${e.dayType === 'half' ? 'half day' : 'full day'}, +₹${formatMoney(e.amount)}`
        : `${shortDate(e.date)}: ${e.type === 'advance' ? 'Advance' : 'Payment'}${e.site ? ` (${siteText(e.site, lang, 'roman')})` : ''}, -₹${formatMoney(e.amount)}`,
    );
  return [`Mera Hisaab: ${name}`, ...lines, `Balance owed: ₹${formatMoney(stats.all.balance)}`].join('\n');
}

export function downloadBlob(blob, fileName) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// Share sheet when the phone supports sharing images (Android Chrome opens
// WhatsApp from there). Otherwise save the image and open WhatsApp with text.
export async function shareCard({ blob, text, fileName = 'mera-hisaab.png' }) {
  const file = new File([blob], fileName, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, fileName);
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  return 'downloaded';
}
