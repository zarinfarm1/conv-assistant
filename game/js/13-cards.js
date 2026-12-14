'use strict';

// ============================================================
// ورق‌های دفتر قدیمی — قبل از اولین رویارویی با هر نوع دشمن
// رتبه‌ها: E < D < C < B < A < S < SS < SSS (بالاتر: GOD و X100)
// ============================================================
// یادداشت‌های دفتر به دست‌خط شروین ۱ است. old = رتبه‌ای که خط زده و عوض کرده.
const CARDS = {
  human:   {n:'آدم‌ها', r:'E', t:['بعضی‌هایشان تفنگ دارند. فکر می‌کنند تو خطرناکی.', 'حق هم دارند. اگر می‌توانی، فقط بیهوششان کن.']},
  bird:    {n:'پرنده‌ی زمان', r:'D', old:'E', t:['اول جیغ می‌کشد، بعد شیرجه می‌زند.', 'کنار برو، بعد بزن. چشم آن‌ها در آسمان است.']},
  agent:   {n:'مأمور سرنوشت', r:'D', t:['صورت ندارند، دستور دارند. بعضی‌ها شلیک می‌کنند.', 'آدم نیستند. خودم را هنوز قانع نکرده‌ام.']},
  shield:  {n:'سپردار', r:'C', old:'D', t:['از روبه‌رو نزن. سه بار امتحان کردم.', 'برو پشتش. اگر نشد، چهار ضربه یا یک مولوتوف.']},
  phantom: {n:'سایه', r:'B', old:'C', t:['فکر کردی رفته؟ پشت سرت است.', 'چشم‌های سرخش را دنبال کن. وقتی پیدا شد، بزن.']},
  lunger:  {n:'شکارچی', r:'B', t:['یک‌دفعه خیز برمی‌دارد.', 'صبر کن بپرد، جاخالی بده، بعد نوبت توست.']},
  slower:  {n:'زمان‌بند', r:'A', old:'B', t:['گلوله‌ی آبی‌اش وقتت را می‌دزدد.', 'یک بار خوردم. یک دقیقه‌اش یک سال طول کشید. جاخالی بده.']},
  hunter:  {n:'شکارچیِ زمان‌بند', r:'S', old:'A', t:['هم می‌پرد، هم کندت می‌کند.', 'اول منتظر خیزش باش. عجله همان چیزی است که می‌خواهد.']},
  kian:    {n:'کیان', r:'S', t:['ضربه‌ی سریع، ضربه‌ی سنگین، موج شمشیر.', 'بعد از هر حمله نفس می‌گیرد. همان‌جا بزن.']},
  khand:   {n:'خندانور', r:'SS', old:'S', t:['اول سگ. بعد صبر کن تا خسته شود.', 'به خنده‌اش گوش نده. من دادم.']},
  dog:     {n:'سگِ خندانور', r:'B', t:['تا او زنده است، صاحبش آسیب نمی‌بیند.', 'تقصیر خودش نیست که وفادار است.']},
  phoenix: {n:'ققنوس', r:'SS', t:['نکشش. هر بار قوی‌تر برمی‌گردد.', 'یک‌جا نایست. فقط دوام بیاور.'], note:'اگر این را می‌خوانی، باز هم نتوانستم.'},
};
const HAND = "'Aref Ruqaa', Vazirmatn, serif";
if (document.fonts && document.fonts.load) {
  document.fonts.load("20px 'Aref Ruqaa'", 'ا'); document.fonts.load("700 30px 'Aref Ruqaa'", 'ا');
}
const sketches = {}; // طرح مدادی هر دشمن، یک بار ساخته می‌شود
let cardQueue = [], cardReturn = 'play', cardT = 0, cardPadWasHidden = false, seenCards = new Set();
try { seenCards = new Set(JSON.parse(localStorage.getItem('zf_cards') || '[]')); } catch (_) {}

function cardKey(e) {
  if (e.kian) return 'kian';
  if (e.khand) return 'khand';
  if (e.dog) return 'dog';
  if (e.phoenix) return 'phoenix';
  if (e.fly) return 'bird';
  if (e.shield) return 'shield';
  if (e.phantom) return 'phantom';
  if (e.slower) return e.lunger ? 'hunter' : 'slower';
  if (e.lunger) return 'lunger';
  return e.human ? 'human' : 'agent';
}
function resetCards() {
  seenCards = new Set();
  try { localStorage.removeItem('zf_cards'); } catch (_) {}
}
// بعد از بارگذاری مرحله صدا زده می‌شود
function openCards() {
  cardQueue = [];
  if (mode !== 'play' && mode !== 'talk') return;
  for (const e of enemies) {
    const k = cardKey(e);
    if (!seenCards.has(k) && !cardQueue.includes(k)) cardQueue.push(k);
  }
  if (!cardQueue.length) return;
  cardReturn = mode; mode = 'card'; cardT = 0;
  cardPadWasHidden = PAD.classList.contains('hide');
  PAD.classList.add('hide');
  releaseInputs();
}
function cardAdvance() {
  if (mode !== 'card' || cardT < 30) return; // جلوگیری از رد شدن ناخواسته
  seenCards.add(cardQueue.shift());
  if (!testMode) { try { localStorage.setItem('zf_cards', JSON.stringify([...seenCards])); } catch (_) {} }
  cardT = 0;
  if (cardQueue.length) return;
  mode = cardReturn;
  if (!cardPadWasHidden) PAD.classList.remove('hide');
}

function cardPortrait(k, cx, gy) {
  const t = anim * 16.67, oldCam = camX, oldKills = kills;
  camX = 0; kills = 0;
  X.save(); X.translate(cx, gy);
  if (k === 'khand') { X.scale(1.6, 1.6); oldMan({sil:false, t, arm:0, laugh:1, eyes:'laugh', mouth:1, stoop:0, cane:true}); }
  else if (k === 'dog') { X.scale(2.5, 2.5); dogShape({sil:false, t, pose:'stand', ph:0, red:true}); }
  else if (k === 'phoenix') {
    X.scale(0.75, 0.75);
    drawPhoenix({x:-20, y:-90, f:-1, hp:1, maxHp:1, state:'patrol', st:0, flash:0, stillT:0, phoenix:true, boss:true});
  } else {
    const big = k === 'kian';
    const sc = big ? 2 : 4;
    X.scale(k === 'bird' ? 3.4 : sc, k === 'bird' ? 3.4 : sc);
    const w = big ? 44 : (k === 'bird' ? 28 : 22), h = big ? 60 : (k === 'bird' ? 20 : 30);
    const e = {x:-w / 2, y:k === 'bird' ? -38 : -h, f:1, state:'patrol', st:0, walkT:0, flash:0, hp:big ? 0 : 1, maxHp:1, shieldHits:0,
      human:k === 'human', shield:k === 'shield', fly:k === 'bird', kian:big, boss:big,
      slower:k === 'slower' || k === 'hunter', shoots:k === 'slower' || k === 'hunter'};
    drawEnemyRaw(e);
  }
  X.restore();
  camX = oldCam; kills = oldKills;
}
// تصویر دشمن را به طرح مدادی قهوه‌ای تبدیل می‌کند (روی بوم پاک، قبل از رسم ورق)
function makeSketch(k) {
  const BW = 260, BH = 280, pw = Math.round(BW * DPR), ph = Math.round(BH * DPR);
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, CV.width, CV.height);
  X.setTransform(DPR, 0, 0, DPR, 0, 0);
  cardPortrait(k, BW / 2, BH - 30);
  X.restore();
  const src = X.getImageData(0, 0, pw, ph), d = src.data, out = new ImageData(pw, ph), o = out.data;
  const val = (x, y) => { // تیرگی روی زمینه‌ی سفید
    const i = (Math.max(0, Math.min(ph - 1, y)) * pw + Math.max(0, Math.min(pw - 1, x))) * 4, a = d[i + 3] / 255;
    return 255 - a * (255 - (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11));
  };
  const st = Math.max(1, Math.round(DPR)), period = 5 * st;
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const i = (y * pw + x) * 4;
    if (d[i + 3] < 60) continue; // بیرون از بدن (و سایه‌ی زیر پا) خالی می‌ماند
    const edge = Math.min(1, (Math.abs(val(x + st, y) - val(x - st, y)) + Math.abs(val(x, y + st) - val(x, y - st))) / 90);
    const dark = 1 - val(x, y) / 255;
    let a = dark * 0.3;
    if (dark > 0.45 && (x + y) % period < st) a += 0.4;          // هاشور
    if (dark > 0.75 && (x - y + 10000) % period < st) a += 0.3;  // هاشور متقاطع
    a = Math.max(a, edge * 0.95) * (0.85 + Math.random() * 0.15); // بافت مداد
    o[i] = 70; o[i + 1] = 44; o[i + 2] = 28; o[i + 3] = Math.min(255, a * 255);
  }
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  c.getContext('2d').putImageData(out, 0, 0);
  return c;
}

function noteLines(text, x, y, maxW, lh) {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && X.measureText(next).width > maxW) { X.fillText(line, x, y); y += lh; line = word; }
    else line = next;
  }
  X.fillText(line, x, y);
  return y + lh;
}

function drawCard() {
  const k = cardQueue[0], c = CARDS[k];
  if (!c) return;
  const sk = sketches[k] || (sketches[k] = makeSketch(k));
  const x = 70, y = 26, w = 660, h = 358, ink = '#3b2415', red = '#8a2a1c';
  X.save();
  X.setTransform(DPR, 0, 0, DPR, 0, 0);
  X.fillStyle = '#0b0807'; X.fillRect(0, 0, W, H);
  // جلد چرمی و ورق کهنه
  X.fillStyle = '#3a2116'; X.beginPath(); X.roundRect(x - 12, y - 10, w + 30, h + 20, 10); X.fill();
  X.beginPath(); X.moveTo(x + 6, y);
  X.lineTo(x + w, y); X.lineTo(x + w, y + h); X.lineTo(x + 8, y + h);
  for (let yy = y + h; yy > y; yy -= 14) X.lineTo(x + ((yy * 7) % 11), yy - 7); // لبه‌ی پاره
  X.closePath();
  const pg = X.createRadialGradient(W / 2, y + h / 2, 60, W / 2, y + h / 2, 420);
  pg.addColorStop(0, '#e9d9b4'); pg.addColorStop(1, '#b4976a');
  X.fillStyle = pg; X.fill();
  for (let i = 0; i < 26; i++) { // لک‌ها
    X.fillStyle = 'rgba(110,70,30,0.09)'; X.beginPath();
    X.arc(x + 20 + (i * 137) % (w - 40), y + 14 + (i * 89) % (h - 28), 1 + (i * 5) % 7, 0, TAU); X.fill();
  }
  X.strokeStyle = 'rgba(100,60,20,0.16)'; X.lineWidth = 6; X.beginPath(); X.arc(x + 96, y + h - 58, 34, 0.4, 5.4); X.stroke();
  X.fillStyle = 'rgba(60,35,15,0.25)'; X.fillRect(x + w - 16, y, 16, h); // عطف دفتر
  // خط‌های دفتر
  X.strokeStyle = 'rgba(90,60,40,0.18)'; X.lineWidth = 1;
  for (let ly = y + 112; ly < y + h - 30; ly += 30) { X.beginPath(); X.moveTo(x + 290, ly + 8); X.lineTo(x + w - 30, ly + 8); X.stroke(); }
  // طرح دشمن
  X.drawImage(sk, x + 14, y + 42, 260, 280);
  X.strokeStyle = 'rgba(70,44,28,0.5)'; X.lineWidth = 1.2; X.beginPath();
  X.moveTo(x + 50, y + 296); X.lineTo(x + 232, y + 292); X.moveTo(x + 70, y + 301); X.lineTo(x + 214, y + 299); X.stroke();
  // متن
  const rx = x + w - 34;
  X.textAlign = 'right'; X.textBaseline = 'alphabetic';
  X.fillStyle = 'rgba(59,36,21,0.6)'; X.font = '14px ' + HAND;
  X.fillText('دفتر قدیمی · ورق ' + fa(Object.keys(CARDS).indexOf(k) + 3), rx, y + 30);
  X.fillStyle = ink; X.font = 'bold 32px ' + HAND; X.fillText(c.n, rx, y + 78);
  // رتبه: با مداد قرمز دور آن خط کشیده
  const bx = x + 326, by = y + 66;
  X.strokeStyle = red; X.lineWidth = 2.2; X.beginPath(); X.ellipse(bx, by, 32, 27, -0.15, 0.3, TAU + 0.55); X.stroke();
  X.fillStyle = red; X.textAlign = 'center'; X.font = 'bold 30px ' + HAND; X.fillText(c.r, bx, by + 10);
  if (c.old) {
    X.fillStyle = 'rgba(59,36,21,0.65)'; X.font = '18px ' + HAND; X.fillText(c.old, bx + 52, by - 8);
    X.strokeStyle = red; X.lineWidth = 2; X.beginPath(); X.moveTo(bx + 40, by - 8); X.lineTo(bx + 66, by - 20); X.stroke();
  }
  X.textAlign = 'right'; X.fillStyle = ink; X.font = '22px ' + HAND;
  let ty = y + 134;
  for (const para of c.t) ty = noteLines(para, rx, ty, 340, 30) + 2;
  if (c.note) {
    X.save(); X.translate(rx - 6, y + h - 34); X.rotate(-0.03);
    X.fillStyle = red; X.font = '16px ' + HAND; X.fillText(c.note, 0, 0); X.restore();
  }
  X.textAlign = 'center'; X.font = '13px Vazirmatn';
  X.fillStyle = `rgba(255,255,255,${cardT < 30 ? 0.2 : 0.5 + 0.3 * Math.sin(anim * 0.1)})`;
  X.fillText('برای ورق زدن لمس کن' + (cardQueue.length > 1 ? ' · ' + fa(cardQueue.length - 1) + ' ورق دیگر' : ''), W / 2, y + h + 26);
  X.restore();
}
