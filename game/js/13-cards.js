'use strict';

// ============================================================
// دفتر شروین ۱ — یادداشت‌ها پیش از نخستین رویارویی با هر دشمن
// مسیر فروپاشی: آغاز محتاطانه → خشم در فصل دوم → وسواس و جنون در فصل سوم
// ترتیب باس‌ها: کیان (مرحله اول)، خندانور (مرحله دوم)، ققنوس زمان (مرحله سوم)
// ============================================================

const CARDS = {
  // مقدمه: فقط یک دفترچه برای هر کسی که آن را پیدا کند؛ هیچ ماجرایی لو نمی‌رود.
  preface: {n:'برای کسی که این را پیدا می‌کند', r:'', mood:0, t:[
    'اگر این دفتر به دستت رسیده، لطفاً دورش نینداز. هرچه دیده‌ام این‌جا نوشته‌ام.',
    'شاید روزی به کارت بیاید. با دقت بخوان و عجله نکن.'
  ]},

  // فصل اول: شروین هنوز منطقی، دقیق و تا حدی دلسوز است.
  human:   {n:'آدم‌ها', r:'E', mood:0, t:['بعضی‌هایشان تفنگ دارند. فکر می‌کنند تو خطرناکی. تا وقتی مجبور نشدی، درگیرشان نشو.', 'همه‌شان دشمن نیستند. این را فراموش نکن؛ حتی وقتی خودشان فراموش کرده‌اند.']},
  bird:    {n:'پرنده‌ی زمان', r:'D', old:'E', mood:0, t:['اول جیغ می‌کشد، بعد شیرجه می‌زند. صدایش را بشنو؛ قبل از حمله فرصت کوتاهی داری.', 'از بالا مراقب است. اگر فقط به روبه‌رو نگاه کنی، دیر متوجهش می‌شوی.']},
  agent:   {n:'مأمور سرنوشت', r:'D', mood:0, t:['صورت ندارند؛ فقط دستور دارند. بعضی‌هایشان از فاصله شلیک می‌کنند، پس بی‌گدار جلو نرو.', 'نمی‌دانم چه چیزی از آن‌ها باقی مانده. شاید هیچ‌وقت چیزی جز دستور نبوده‌اند.']},
  shield:  {n:'سپردار', r:'C', old:'D', mood:1, t:['از روبه‌رو حمله نکن. سپرش ضربه را می‌گیرد. دورش بزن و از پشت امتحان کن.', 'سه بار اشتباه کردم. سه بار. کاش زودتر نوشته بودمش.']},
  phantom: {n:'سایه', r:'B', old:'C', mood:1, t:['وقتی ناپدید شد، مبارزه تمام نشده. پشت سرت را بررسی کن؛ معمولاً همان‌جاست.', 'چشم‌های سرخش را دنبال کن. دیدنش آسان نیست، اما ندیدنش بدتر است.']},
  lunger:  {n:'شکارچی', r:'B', mood:1, t:['پیش از جهش مکث کوتاهی دارد. همان لحظه آماده‌ی جاخالی باش؛ بعد از فرودش فرصت حمله داری.', 'یک بار غافلگیرم کرد. فقط یک بار. هنوز آن لحظه را به یاد دارم.']},
  slower:  {n:'زمان‌بند', r:'A', old:'B', mood:1, t:['گلوله‌ی آبی‌اش زمانت را کند می‌کند. مسیرش را بخوان و پیش از برخورد جاخالی بده.', 'یک لحظه گیرش افتادم. یک لحظه... اما انگار تمام عمرم طول کشید.']},
  hunter:  {n:'شکارچیِ زمان‌بند', r:'S', old:'A', mood:1, t:['هم جهش می‌کند، هم با گلوله‌ی آبی سرعتت را می‌گیرد. فاصله را حفظ کن و اول حمله‌ی جهشی‌اش را رد کن.', 'دیگر نمی‌خواهم فقط فرار کنم. باید راهی پیدا کنم که قبل از او ضربه بزنم.']},

  // باس مرحله اول: کیان؛ هنوز هدفمند و کنترل‌شده.
  kian:    {n:'کیان', r:'S', mood:1, t:['سه حرکت را پشت سر هم انجام می‌دهد: ضربه‌ی سریع، ضربه‌ی سنگین و موج شمشیر. ترتیبشان را به خاطر بسپار.', 'بعد از هر رشته حمله مکث می‌کند. همان چند لحظه تنها فرصت توست. این بار آماده‌ام.']},

  // فصل دوم: خشم شخصی آشکار می‌شود، اما هنوز منطق باقی است.
  dog:     {n:'سگِ خندانور', r:'B', mood:2, t:['تا وقتی سگ زنده است، صاحبش آسیب نمی‌بیند. اول باید راه را برای رسیدن به خود خندانور باز کنی.', 'می‌دانم فقط از صاحبش محافظت می‌کند. اما هر بار که جلویم می‌ایستد...']},
  khand:   {n:'خندانور', r:'SS', old:'S', mood:2, t:['اول سگش را از سر راه بردار. تا وقتی کنارش است، نمی‌توانی درست به خودش ضربه بزنی.', 'باز هم می‌خندد. بعد از هر ضربه همان خنده. نمی‌فهمم چه چیزی در این کار برایش خنده‌دار است.', 'یک روز آن لبخند محو می‌شود. باید بشود.']},
  mirror:  {n:'آینه', r:'A', mood:2, t:['حرکتش را با دقت نگاه کن. چیزی که می‌بینی ممکن است بازتاب تو باشد، نه خود دشمن. پیش از حمله مطمئن شو کدام تصویر واقعی است.', 'برای یک لحظه خودم را دیدم. همان زخم، همان نگاه... نه. آن من نبود.']},
  reviver: {n:'احیاگر', r:'A', mood:2, t:['اگر دشمنی را از پا انداختی و احیاگر هنوز آزاد است، مراقب باش؛ ممکن است دوباره او را به میدان برگرداند. اول احیاگر را متوقف کن.', 'هر بار که فکر می‌کنم تمام شده، دوباره بلند می‌شوند. این چرخه باید جایی تمام شود.']},

  // از ققنوس به بعد، نوشته‌ها از گزارش دقیق به وسواس و جنون می‌رسند.
  phoenix: {n:'ققنوس زمان', r:'SS', mood:3, t:['کشتمش. دیدم افتاد. این بار مطمئن بودم. پس چرا دوباره بلند شد؟', 'هر بار قوی‌تر برمی‌گردد. چند بار؟ چند بار باید تکرار شود؟', 'نه. دیگر کافی است. راهی باید باشد. باید باشد. باید—'], note:'اگر این را می‌خوانی... من باز هم نتوانستم. چندمین بار است؟'},
  lockman: {n:'قفل‌زن', r:'S', mood:4, t:['در را بست. راه را بست. همه‌چیز را بست. من وقت ندارم. کلید را پیدا کن. بشکنش. فرقی نمی‌کند.', 'باز کن. باز کن. باز کن لعنتی!', 'اگر راهی نمانده باشد، خودم راه را می‌سازم. با هر چیزی که لازم باشد.'], note:'هیچ دری نباید بتواند جلوی من را بگیرد.'},

  // باس فصل چهارم؛ تا زمان نهایی شدن دشمن، متن و تصویر عمداً جای‌نگه‌دارند.
  shervin2:{n:'شروین ۲', r:'SSS', mood:4, reserved:true, t:['او هم من است. باید باشد. همان حرکت‌ها... همان اشتباه‌ها...', 'نه. اگر او من است، پس چرا هنوز ایستاده؟ چرا فقط یکی از ما باید بماند؟'], note:'بعداً باید این صفحه را کامل کنم.'},

  // باس فصل پنجم؛ جای‌نگه‌دار روایی و رتبه‌ای.
  god:     {n:'خدای زمان', r:'GOD', mood:5, reserved:true, t:['زمان از او شروع نمی‌شود. به او ختم می‌شود. این را حالا می‌فهمم.', 'دیگر چیزی برای از دست دادن ندارم. اگر جهان باید بهایش را بدهد...'], note:'نه عقب‌نشینی. نه بخشش. نه پایان برای من.'},

  // شروین ۱ یک کارت دشمن عادی نیست؛ صفحه‌ی ویژه و فعلاً خالی می‌ماند.
  shervin1:{n:'شروین ۱', r:'X100', mood:5, reserved:true, blank:true, t:[]}
};

const HAND = "'Aref Ruqaa', Vazirmatn, serif";
const ENGLISH_HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";

if (document.fonts && document.fonts.load) {
  document.fonts.load("20px 'Aref Ruqaa'", 'ا');
  document.fonts.load("700 30px 'Aref Ruqaa'", 'ا');
}

let cardShownAt = 0, cardErrMsg = '', cardQueue = [], cardReturn = 'play', cardT = 0, cardPadWasHidden = false, seenCards = new Set();

try {
  seenCards = new Set(JSON.parse(localStorage.getItem('zf_cards') || '[]'));
} catch (_) {}

function cardKey(e) {
  if (e.kian) return 'kian';
  if (e.khand) return 'khand';
  if (e.dog) return 'dog';
  if (e.phoenix) return 'phoenix';
  // فقط نام‌کلیدهای صریح؛ از aliasهای حدسی استفاده نمی‌کنیم.
  if (e.mirror) return 'mirror';
  if (e.reviver) return 'reviver';
  if (e.lockman) return 'lockman';
  if (e.shervin2) return 'shervin2';
  if (e.god) return 'god';
  if (e.fly) return 'bird';
  if (e.shield) return 'shield';
  if (e.phantom) return 'phantom';
  if (e.slower) return e.lunger ? 'hunter' : 'slower';
  if (e.lunger) return 'lunger';
  return e.human ? 'human' : 'agent';
}

function resetCards() {
  seenCards = new Set();
  try {
    localStorage.removeItem('zf_cards');
  } catch (_) {}
}

function openCards() {
  cardQueue = []; snapKey = '';
  if (mode !== 'play' && mode !== 'talk') return;

  // مقدمه فقط یک بار و پیش از نخستین کارت دشمن نمایش داده می‌شود.
  if (CARDS.preface && !seenCards.has('preface')) {
    cardQueue.push('preface');
  }

  for (const e of enemies) {
    const k = cardKey(e);
    if (!seenCards.has(k) && !cardQueue.includes(k)) {
      cardQueue.push(k);
    }
  }

  if (!cardQueue.length) return;

  cardReturn = mode;
  mode = 'card';
  cardT = 0; cardShownAt = performance.now();
  cardPadWasHidden = PAD.classList.contains('hide');
  PAD.classList.add('hide');
  releaseInputs();
}

function cardAdvance() {
  if (mode !== 'card' || !cardQueue.length || performance.now() - cardShownAt < 450) return;

  seenCards.add(cardQueue.shift());

  if (!testMode) {
    try {
      localStorage.setItem('zf_cards', JSON.stringify([...seenCards]));
    } catch (_) {}
  }

  cardT = 0; cardShownAt = performance.now(); snapKey = '';

  if (cardQueue.length) return;

  mode = cardReturn;
  if (!cardPadWasHidden) PAD.classList.remove('hide');
}

function notebookText(text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';

  for (const word of words) {
    const next = line ? line + ' ' + word : word;

    if (line && X.measureText(next).width > maxW) {
      X.fillText(line, x, y);
      y += lineH;
      line = word;
    } else {
      line = next;
    }
  }

  if (line) X.fillText(line, x, y);

  return y + lineH;
}

function notebookPageTexture(x, y, w, h, mood) {
  // کاغذ واقعی و کهنه؛ با پیشروی داستان گرم‌تر، چرک‌تر و خون‌آلودتر می‌شود.
  const base = mood >= 3 ? '#d2b995' : mood >= 2 ? '#dfc9a5' : '#eadbb9';

  X.fillStyle = base;
  X.fillRect(x, y, w, h);

  const shade = X.createLinearGradient(x, y, x + w, y + h);
  shade.addColorStop(0, 'rgba(255,248,220,0.22)');
  shade.addColorStop(1, 'rgba(65,35,15,0.19)');

  X.fillStyle = shade;
  X.fillRect(x, y, w, h);

  // الیاف و لکه‌های قدیمی کاغذ
  for (let i = 0; i < 54; i++) {
    const px = x + ((i * 83 + 19) % w);
    const py = y + ((i * 47 + 13) % h);

    X.fillStyle = i % 3
      ? 'rgba(92,57,28,0.055)'
      : 'rgba(255,250,220,0.12)';

    X.fillRect(px, py, 2 + (i % 5), 1);
  }

  for (let i = 0; i < 7 + mood * 5; i++) {
    const px = x + 12 + ((i * 127 + 31) % (w - 24));
    const py = y + 12 + ((i * 71 + 17) % (h - 24));

    X.fillStyle = mood >= 2
      ? 'rgba(92,35,23,0.10)'
      : 'rgba(95,61,30,0.07)';

    X.beginPath();
    X.ellipse(
      px, py,
      3 + (i % 5) * 2,
      2 + (i % 3) * 2,
      i * 0.4,
      0, TAU
    );
    X.fill();
  }

  // خطوط بسیار کم‌رنگ دفتر
  X.strokeStyle = mood >= 3
    ? 'rgba(115,65,48,0.14)'
    : 'rgba(75,105,115,0.16)';

  X.lineWidth = 1;

  for (let ly = y + 74; ly < y + h - 18; ly += 31) {
    X.beginPath();
    X.moveTo(x + 15, ly);
    X.lineTo(x + w - 14, ly);
    X.stroke();
  }

  X.strokeStyle = 'rgba(150,65,50,0.20)';
  X.beginPath();
  X.moveTo(x + 48, y + 12);
  X.lineTo(x + 48, y + h - 12);
  X.stroke();

  // لکه خون فقط از مرحله دوم به بعد
  if (mood >= 2) {
    const blood = mood >= 3
      ? 'rgba(92,13,18,0.23)'
      : 'rgba(112,25,22,0.13)';

    X.fillStyle = blood;
    X.beginPath();

    X.ellipse(
      x + w - 42,
      y + h - 48,
      mood >= 3 ? 35 : 18,
      mood >= 3 ? 17 : 10,
      -0.45,
      0,
      TAU
    );

    X.fill();

    for (let i = 0; i < (mood >= 3 ? 9 : 3); i++) {
      X.beginPath();
      X.arc(
        x + w - 50 + i * 7,
        y + h - 30 + (i % 3) * 5,
        2 + (i % 3),
        0,
        TAU
      );
      X.fill();
    }
  }
}

// ---------- طرح ذغالی دشمن‌ها ----------
const PORTRAIT_KEYS = new Set(['human','bird','agent','shield','phantom','lunger','slower','hunter','kian','dog','khand','phoenix']);
const sketchCache = {};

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
    const big = k === 'kian', bird = k === 'bird';
    X.scale(bird ? 3.4 : big ? 2 : 4, bird ? 3.4 : big ? 2 : 4);
    const w = big ? 44 : bird ? 28 : 22, h = big ? 60 : bird ? 20 : 30;
    drawEnemyRaw({x:-w / 2, y:bird ? -38 : -h, f:1, state:'patrol', st:0, walkT:0, flash:0, hp:big ? 0 : 1, maxHp:1, shieldHits:0,
      human:k === 'human', shield:k === 'shield', fly:bird, kian:big, boss:big, phantom:k === 'phantom',
      lunger:k === 'lunger' || k === 'hunter', slower:k === 'slower' || k === 'hunter', shoots:k === 'slower' || k === 'hunter'});
  }
  X.restore();
  camX = oldCam; kills = oldKills;
}

// تصویر بازی را به نقاشی ذغالی تبدیل می‌کند: خط‌های کلفت و نرم، سایه‌ی دودی و دانه‌ی کاغذ.
function makeCharcoal(k) {
  // کیفیت متوسط کافی است (نقاشی ذغالی نرم است) و ساخت را روی گوشی چند برابر سریع‌تر می‌کند.
  const SC = Math.min(DPR, 2), BW = 260, BH = 280, pw = Math.round(BW * SC), ph = Math.round(BH * SC);
  const grab = () => {
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, CV.width, CV.height);
    X.setTransform(SC, 0, 0, SC, 0, 0);
    cardPortrait(k, BW / 2, BH - 30);
    X.restore();
    return X.getImageData(0, 0, pw, ph).data;
  };
  let d;
  try { d = grab(); }
  catch (err) { // بوم از قبل «آلوده» شده (عکس دفتر از منبع دیگر): بازنشانی بوم آن را پاک می‌کند
    CV.width = CV.width; X.direction = 'rtl';
    d = grab();
  }
  const out = new ImageData(pw, ph), o = out.data, n = pw * ph;
  const lum = new Float32Array(n); // تیرگی هر نقطه، یک بار محاسبه می‌شود
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const a = d[j + 3] / 255;
    lum[i] = 255 - a * (255 - (d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11));
  }
  const st = Math.max(2, Math.round(SC * 1.6)), per = 6 * Math.round(SC);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let x0 = pw, y0 = ph, x1 = 0, y1 = 0;
  for (let y = st; y < ph - st; y++) {
    for (let x = st; x < pw - st; x++) {
      const i = y * pw + x;
      if (d[i * 4 + 3] < 50) continue;
      const edge = Math.min(1, (Math.abs(lum[i + st] - lum[i - st]) + Math.abs(lum[i + st * pw] - lum[i - st * pw])) / 80);
      const dark = 1 - lum[i] / 255;
      let a = dark * 0.45 + edge * 0.9;
      if (dark > 0.35 && (x * 2 + y) % per < st) a += 0.25; // هاشور تند
      a *= 0.7 + rnd() * 0.3;
      const al = Math.min(255, a * 255);
      o[i * 4] = 38; o[i * 4 + 1] = 30; o[i * 4 + 2] = 27; o[i * 4 + 3] = al;
      if (al > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  c.getContext('2d').putImageData(out, 0, 0);
  c.bbox = x1 > x0 ? [x0 / pw, y0 / ph, (x1 - x0) / pw, (y1 - y0) / ph] : [0, 0, 1, 1]; // محدوده‌ی خود طرح
  return c;
}
// قاب‌های مختلف از همان طرح: تمام‌قد، سر و بالاتنه، جزئیات
const CROPS = {
  full:   [0.00, 0.00, 1.00, 1.00],
  head:   [0.18, 0.02, 0.64, 0.50],
  detail: [0.05, 0.24, 0.90, 0.42]
};
const CROP_OVERRIDE = { // دشمن‌هایی که شکل انسانی ندارند: قاب‌های مرکزی
  phoenix: {head:[0.15, 0.10, 0.70, 0.75], detail:[0.25, 0.25, 0.50, 0.55]},
  bird:    {head:[0.05, 0.10, 0.90, 0.80], detail:[0.30, 0.15, 0.55, 0.70]},
  dog:     {head:[0.35, 0.00, 0.65, 0.60], detail:[0.10, 0.20, 0.60, 0.70]}
};
function cropFor(k, view) { // نسبت به محدوده‌ی خود طرح، نه کل بوم
  const r = (CROP_OVERRIDE[k] && CROP_OVERRIDE[k][view]) || CROPS[view];
  const b = (sketchCache[k] && sketchCache[k].bbox) || [0, 0, 1, 1];
  return [b[0] + r[0] * b[2], b[1] + r[1] * b[3], r[2] * b[2], r[3] * b[3]];
}
function drawCharcoal(k, view, x, y, w, h, tilt) {
  const base = sketchCache[k] || (sketchCache[k] = makeCharcoal(k));
  const r = cropFor(k, view), sw = base.width, sh = base.height;
  // نرمی دودی: یک نسخه‌ی محو کمی جابه‌جا، بعد خط تیز
  X.save();
  X.translate(x + w / 2, y + h / 2); X.rotate(tilt);
  const fit = Math.min(w / (r[2] * sw), h / (r[3] * sh));
  const dw = r[2] * sw * fit, dh = r[3] * sh * fit;
  X.globalAlpha = 0.22; // سایه‌ی دودی: دو نسخه‌ی کم‌رنگ و کمی جابه‌جا (بدون فیلتر، تا روی همه‌ی گوشی‌ها سریع باشد)
  X.drawImage(base, r[0] * sw, r[1] * sh, r[2] * sw, r[3] * sh, -dw / 2 + 2.5, -dh / 2 + 2.5, dw, dh);
  X.drawImage(base, r[0] * sw, r[1] * sh, r[2] * sw, r[3] * sh, -dw / 2 - 1.5, -dh / 2 + 1.5, dw, dh);
  X.globalAlpha = 0.95;
  X.drawImage(base, r[0] * sw, r[1] * sh, r[2] * sw, r[3] * sh, -dw / 2, -dh / 2, dw, dh);
  X.restore();
}
// برای دشمنی که هنوز نداریم: لکه‌ی ذغالی و علامت سؤال
function drawCharcoalMystery(x, y, w, h, mood) {
  X.save(); X.translate(x + w / 2, y + h / 2);
  const g = X.createRadialGradient(0, 0, 4, 0, 0, Math.min(w, h) / 2);
  g.addColorStop(0, 'rgba(30,22,20,0.55)'); g.addColorStop(1, 'rgba(30,22,20,0)');
  X.fillStyle = g; X.fillRect(-w / 2, -h / 2, w, h);
  X.direction = 'ltr'; X.textAlign = 'center'; X.fillStyle = 'rgba(30,22,20,0.8)';
  X.font = `bold ${Math.round(h * 0.6)}px ${ENGLISH_HAND}`; X.fillText('?', 0, h * 0.2);
  X.restore();
}

// ---------- پس‌زمینه‌ی نوشته‌های انگلیسی ----------
// کم‌رنگ، مرتب و داخل صفحه؛ دور طرح‌ها خالی می‌شود.
// ---------- پس‌زمینه‌ی دفتر: سه عکس برای سه فصل ----------
// عکس را با crossOrigin می‌گیریم تا بوم «آلوده» نشود (وگرنه getImageData خطا می‌دهد)؛
// اگر سرور اجازه نداد، بدون آن دوباره می‌گیریم و بعداً بوم را بازنشانی می‌کنیم.
function loadNbImage(i) {
  const im = new Image(), url = 'assets/notebook-' + i + '.png';
  im.crossOrigin = 'anonymous';
  im.onerror = () => { if (im.crossOrigin) { im.onerror = null; im.crossOrigin = null; im.removeAttribute('crossorigin'); im.src = url + '?r=1'; } };
  im.src = url;
  return im;
}
const NB_IMG = [1, 2, 3].map(loadNbImage);
function nbImage(mood) {
  const im = NB_IMG[mood >= 3 ? 2 : mood >= 2 ? 1 : 0];
  return im.complete && im.naturalWidth ? im : null;
}
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
}

// لکه‌ی خون طبیعی: چند لکه‌ی نامنظم روی هم، تیره در وسط و محو در لبه، قطره‌های پاشیده و گاهی چکه
function bloodSplat(cx, cy, r, rnd, drip) {
  X.save();
  const blobs = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < blobs; i++) {
    const bx = cx + (rnd() - 0.5) * r * 0.9, by = cy + (rnd() - 0.5) * r * 0.7, br = r * (0.35 + rnd() * 0.45);
    const g = X.createRadialGradient(bx, by, 0, bx, by, br);
    g.addColorStop(0, 'rgba(70,6,10,0.78)'); g.addColorStop(0.55, 'rgba(105,14,16,0.5)'); g.addColorStop(1, 'rgba(120,20,18,0)');
    X.fillStyle = g; X.beginPath(); X.ellipse(bx, by, br * (0.8 + rnd() * 0.5), br * (0.6 + rnd() * 0.6), rnd() * 3, 0, TAU); X.fill();
  }
  const drops = 6 + Math.floor(rnd() * 8);
  for (let i = 0; i < drops; i++) {
    const ang = rnd() * TAU, dist = r * (0.7 + rnd() * 1.3), dr = 0.8 + rnd() * 2.6;
    X.fillStyle = `rgba(${80 + Math.floor(rnd() * 40)},8,12,${0.55 + rnd() * 0.3})`;
    X.beginPath(); X.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, dr, 0, TAU); X.fill();
  }
  if (drip) {
    const dx = cx + (rnd() - 0.5) * r * 0.6, len = r * (1.2 + rnd() * 1.6);
    X.strokeStyle = 'rgba(88,8,12,0.7)'; X.lineWidth = 1.6 + rnd() * 1.4; X.lineCap = 'round';
    X.beginPath(); X.moveTo(dx, cy); X.bezierCurveTo(dx + 1.5, cy + len * 0.4, dx - 1, cy + len * 0.7, dx + 0.5, cy + len); X.stroke();
    X.fillStyle = 'rgba(80,6,10,0.85)'; X.beginPath(); X.arc(dx + 0.5, cy + len, 2.2, 0, TAU); X.fill();
  }
  X.restore();
}
function fingerSmear(x, y, len, ang, rnd) {
  X.save(); X.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    X.strokeStyle = `rgba(95,12,14,${0.16 + rnd() * 0.14})`; X.lineWidth = 3.5 + rnd() * 2.5;
    X.beginPath(); X.moveTo(x + i * 5, y + (rnd() - 0.5) * 3);
    X.quadraticCurveTo(x + i * 5 + Math.cos(ang) * len * 0.5 + (rnd() - 0.5) * 10, y + Math.sin(ang) * len * 0.5,
                       x + i * 5 + Math.cos(ang) * len, y + Math.sin(ang) * len);
    X.stroke();
  }
  X.restore();
}

// ---------- نوشته‌های انگلیسی پس‌زمینه: شلوغ، کج و روی هم، مثل دفتر واقعی ----------
function drawNotebookScribbles(x, y, w, h, mood, side, keyName, holes) {
  const calm = [
    'the same sound again and again / keep the sequence in mind', 'I have seen this before but the details refuse to stay',
    'observe the movement first / do not waste another attempt', 'there is always a reason behind the pattern / find it',
    'the light changes before the attack / perhaps that matters', 'I should write this down before the memory disappears',
    'something is wrong with the way time moves around them', 'count the steps / watch the hands / listen carefully',
    'I cannot trust what I remember anymore', 'every failure leaves a mark / every mark is a warning',
    'not the first time / certainly not the last', 'a different approach may reveal what I missed'
  ];
  const broken = [
    'again again again / it stood up / I saw it fall', 'how many times / how many / I stopped counting',
    'not dead / never dead / make it stay down', 'there is no pattern / there must be / find it',
    'I remember this page / I remember writing this page', 'no door / no lock / no rule can keep me here',
    'do not stop / do not think / do not let it rise', 'the clock is wrong / the clock is lying',
    'one more time / just one more / no more after this', 'if it returns then I will return / again / again'
  ];
  const lines = mood >= 3 ? broken : calm;
  const rnd = seeded(keyName + side + 'scr');
  X.save();
  X.beginPath(); X.rect(x + 8, y + 6, w - 16, h - 12); X.clip();
  X.direction = 'ltr'; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  const baseA = mood >= 3 ? 0.50 : mood >= 2 ? 0.44 : 0.34;
  const hue = mood >= 3 ? '52,24,22' : mood >= 2 ? '56,38,30' : '48,42,34';
  for (let ly = y + 14 + rnd() * 6; ly < y + h - 6; ly += 10 + rnd() * 7) {
    let px = x + 10 + rnd() * 24;
    while (px < x + w - 14) {
      const phrase = lines[Math.floor(rnd() * lines.length)];
      const fs = 7.5 + rnd() * 4.5, cut = 14 + Math.floor(rnd() * (phrase.length - 10));
      X.font = `${fs}px ${ENGLISH_HAND}`;
      X.fillStyle = `rgba(${hue},${(baseA * (0.55 + rnd() * 0.6)).toFixed(2)})`;
      const frag = phrase.slice(0, cut);
      X.save(); X.translate(px, ly + (rnd() - 0.5) * 3); X.rotate((rnd() - 0.5) * 0.05); X.fillText(frag, 0, 0); X.restore();
      px += X.measureText(frag).width * (0.7 + rnd() * 0.55) + 6 + rnd() * 22;
    }
  }
  X.restore();
  // کمی کاغذ دور هر طرح، ولی نوشته تا نزدیک لبه‌اش می‌رسد
  for (const hz of holes) {
    const cx = hz.x + hz.w / 2, cy = hz.y + hz.h / 2, r = Math.max(hz.w, hz.h) * 0.5;
    const g = X.createRadialGradient(cx, cy, r * 0.35, cx, cy, r);
    const paper = mood >= 3 ? '214,190,150' : mood >= 2 ? '226,206,170' : '236,222,190';
    g.addColorStop(0, `rgba(${paper},0.7)`); g.addColorStop(1, `rgba(${paper},0)`);
    X.fillStyle = g; X.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
}

// طرح ذغالی با لبه‌ی ناهموار و گاهی قاب کج
function drawCharcoalSlot(k, z, rnd, mood) {
  const base = sketchCache[k], r = cropFor(k, z.view);
  const fit = Math.min(z.w / (r[2] * base.width), z.h / (r[3] * base.height));
  const dw = r[2] * base.width * fit, dh = r[3] * base.height * fit;
  const jag = (x, y, w, h) => {
    X.beginPath();
    const pts = [], n = 9, j = () => (rnd() - 0.5) * 6;
    for (let i = 0; i <= n; i++) pts.push([x + w * i / n, y + j()]);
    for (let i = 1; i <= n; i++) pts.push([x + w + j(), y + h * i / n]);
    for (let i = n - 1; i >= 0; i--) pts.push([x + w * i / n, y + h + j()]);
    for (let i = n - 1; i >= 1; i--) pts.push([x + j(), y + h * i / n]);
    pts.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.closePath();
  };
  X.save();
  X.translate(z.x + z.w / 2, z.y + z.h / 2); X.rotate(z.tilt);
  if (z.framed) { // طرح چسبانده‌شده با دو تکه چسب
    jag(-dw / 2 - 6, -dh / 2 - 6, dw + 12, dh + 12);
    X.fillStyle = mood >= 3 ? 'rgba(226,204,170,0.82)' : 'rgba(242,229,201,0.85)'; X.fill();
    X.strokeStyle = 'rgba(60,46,36,0.5)'; X.lineWidth = 1.1; X.stroke();
    X.fillStyle = 'rgba(214,196,150,0.82)';
    for (const [tx, ty, ta] of [[-dw / 2 - 9, -dh / 2 - 8, -0.5], [dw / 2 - 8, -dh / 2 - 9, 0.5]]) { X.save(); X.translate(tx, ty); X.rotate(ta); X.fillRect(0, 0, 17, 7); X.restore(); }
  }
  drawCharcoal(k, z.view, -z.w / 2, -z.h / 2, z.w, z.h, 0);
  X.restore();
}

function drawNotebookSpread(mood) {
  const k = cardQueue[0], c = CARDS[k];
  if (!c) return;
  const img = nbImage(mood);
  const ink = mood >= 3 ? '#2a1210' : mood >= 2 ? '#34190f' : '#2c2015';
  const red = mood >= 2 ? '#7b1718' : '#75412c';
  const rnd = seeded(k + 'layout');

  // ساخت طرح از روی بوم اصلی است، پس باید پیش از رسم دفتر انجام شود
  // طرح را از روی اسپریت واقعی می‌سازیم؛ اگر اطلس هنوز نیامده، موقتاً ساخته و بعداً دوباره ساخته می‌شود
  if (PORTRAIT_KEYS.has(k) && sketchCache[k] && sketchCache[k].temp && EnemySprites.readyFor(k)) delete sketchCache[k];
  if (PORTRAIT_KEYS.has(k) && !sketchCache[k]) {
    sketchCache[k] = makeCharcoal(k);
    if (!EnemySprites.readyFor(k)) sketchCache[k].temp = true;
  }

  X.save();
  X.setTransform(DPR, 0, 0, DPR, 0, 0);
  X.fillStyle = '#090706'; X.fillRect(0, 0, W, H);

  let leftX, rightX, pageY, pageH, pageW, spine;
  if (img) {
    const sc = Math.min((W - 40) / img.naturalWidth, (H - 66) / img.naturalHeight);
    const iw = img.naturalWidth * sc, ih = img.naturalHeight * sc, ix = (W - iw) / 2, iy = 18;
    X.shadowColor = 'rgba(0,0,0,0.8)'; X.shadowBlur = 22; X.shadowOffsetY = 8;
    X.drawImage(img, ix, iy, iw, ih);
    X.shadowBlur = 0; X.shadowOffsetY = 0;
    leftX = ix + iw * 0.035; pageW = iw * 0.463; rightX = ix + iw * 0.502;
    pageY = iy + ih * 0.04; pageH = ih * 0.92; spine = ix + iw / 2;
  } else { // اگر عکس هنوز نیامده بود: دفتر ساده
    const bookX = 35, bookY = 28, bookW = W - 70, bookH = H - 78, half = bookW / 2;
    X.fillStyle = '#302016'; X.beginPath(); X.roundRect(bookX - 8, bookY - 6, bookW + 16, bookH + 12, 8); X.fill();
    leftX = bookX + 5; rightX = bookX + half + 2; pageY = bookY + 5; pageH = bookH - 10; pageW = half - 7; spine = bookX + half;
    notebookPageTexture(leftX, pageY, pageW, pageH, mood); notebookPageTexture(rightX, pageY, pageW, pageH, mood);
  }

  // جای طرح‌ها: ۳ تا از پنج جای ممکن، ثابت برای هر دشمن
  const hasArt = PORTRAIT_KEYS.has(k), mystery = !hasArt && !!c.reserved && !c.blank && k !== 'preface';
  const spots = [
    {side:'L', view:'full',   fx:0.05, fy:0.10, w:136, h:146},
    {side:'L', view:'head',   fx:0.50, fy:0.17, w:104, h:96},
    {side:'L', view:'detail', fx:0.34, fy:0.45, w:100, h:86},
    {side:'R', view:'detail', fx:0.04, fy:0.33, w:92,  h:86},
    {side:'R', view:'head',   fx:0.05, fy:0.64, w:84,  h:74}
  ];
  const chosen = [spots[0]];
  const rest = spots.slice(1).sort(() => rnd() - 0.5);
  chosen.push(rest.find(q => q.side === 'R'));
  chosen.push(rest.find(q => q.side === 'L' && !chosen.includes(q)));
  const slots = (hasArt || mystery) ? chosen.filter(Boolean).map(q => ({
    side:q.side, view:q.view, w:q.w, h:q.h, tilt:(rnd() - 0.5) * 0.14, framed:rnd() < 0.4,
    x:(q.side === 'L' ? leftX : rightX) + pageW * q.fx + (rnd() - 0.5) * 8, y:pageY + pageH * q.fy + (rnd() - 0.5) * 8
  })) : [];
  const holes = side => slots.filter(z => z.side === side);
  drawNotebookScribbles(leftX, pageY, pageW, pageH, mood, 'L', k, holes('L'));
  drawNotebookScribbles(rightX, pageY, pageW, pageH, mood, 'R', k, holes('R'));

  for (const z of slots) {
    if (hasArt) drawCharcoalSlot(k, z, rnd, mood);
    else drawCharcoalMystery(z.x, z.y, z.w, z.h, mood);
    // لکه‌ی خون کوچک روی گوشه‌ی بعضی طرح‌ها
    if (mood >= 3 && rnd() < 0.55) bloodSplat(z.x + z.w * (0.2 + rnd() * 0.6), z.y + z.h * (0.65 + rnd() * 0.3), 7 + rnd() * 8, rnd, rnd() < 0.5);
  }

  // عنوان‌ها
  const leftTextX = leftX + pageW - 19, rightTextX = rightX + pageW - 20;
  X.direction = 'rtl'; X.textAlign = 'right'; X.textBaseline = 'alphabetic';
  X.fillStyle = mood >= 2 ? 'rgba(100,30,24,0.82)' : 'rgba(65,48,32,0.75)';
  X.font = `15px ${HAND}`; X.fillText('دفتر مشاهدات', leftTextX, pageY + 31);
  X.font = `14px ${HAND}`; X.fillText('یادداشت شخصی', rightTextX, pageY + 31);
  X.fillStyle = ink; X.font = `${mood >= 2 ? 'bold ' : ''}27px ${HAND}`; X.fillText(c.n, rightTextX, pageY + 68);
  if (mood >= 2) { // زیرخط با خودکار قرمز، تند و کج
    X.save(); X.strokeStyle = 'rgba(150,20,22,0.8)'; X.lineWidth = 1.6; X.beginPath();
    let sx = rightTextX; X.moveTo(sx, pageY + 76);
    for (let i = 0; i < 9; i++) { sx -= 9 + rnd() * 6; X.lineTo(sx, pageY + 74 + (i % 2) * 5 + rnd() * 3); }
    X.stroke(); X.restore();
  }

  if (c.r) {
    X.save(); X.direction = 'ltr'; X.textAlign = 'left';
    X.fillStyle = mood >= 2 ? 'rgba(105,25,22,0.9)' : 'rgba(75,48,29,0.85)';
    X.font = `italic ${mood >= 2 ? 18 : 16}px ${ENGLISH_HAND}`;
    const ry = pageY + 91; X.fillText('Danger: ' + c.r, rightX + 22, ry);
    if (mood >= 3) { // دور رتبه با قرمز دایره کشیده
      X.strokeStyle = 'rgba(140,18,20,0.75)'; X.lineWidth = 1.8; X.beginPath();
      X.ellipse(rightX + 100, ry - 6, 46, 15, -0.06, 0.4, TAU + 0.7); X.stroke();
    }
    if (c.old) {
      const ox = rightX + 140;
      X.font = `italic 14px ${ENGLISH_HAND}`; X.fillStyle = 'rgba(75,48,29,0.7)'; X.fillText(c.old, ox, ry - 1);
      X.strokeStyle = mood >= 2 ? 'rgba(125,20,20,0.9)' : 'rgba(110,45,30,0.8)'; X.lineWidth = mood >= 2 ? 2 : 1.4;
      X.beginPath(); X.moveTo(ox - 2, ry - 8); X.lineTo(ox + 22, ry + 1); X.stroke();
    }
    X.restore();
  }

  // یادداشت‌های فارسی: چیدمان خودکار، با هاله‌ی نرم کاغذ (نه کادر)
  const notes = c.t || [];
  const fs = notes.length > 2 || notes.join('').length > 330 ? 15 : 16;
  const lineH = f => f + 7;
  const block = (text, x, y, maxW, tilt, f) => {
    X.save(); X.translate(x, y); X.rotate(tilt);
    X.direction = 'rtl'; X.textAlign = 'right'; X.textBaseline = 'alphabetic';
    X.font = `${mood >= 2 ? 'bold ' : ''}${f}px ${HAND}`;
    let n = 1, line = '';
    for (const wd of text.split(' ')) { const nx = line ? line + ' ' + wd : wd; if (line && X.measureText(nx).width > maxW) { n++; line = wd; } else line = nx; }
    const hh = n * lineH(f);
    const paper = mood >= 3 ? '218,194,156' : mood >= 2 ? '230,210,176' : '240,226,196';
    X.save(); X.translate(-maxW / 2, hh / 2 - f * 0.6); X.scale(maxW / 2 + 16, hh / 2 + 10);
    const g = X.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${paper},0.86)`); g.addColorStop(0.7, `rgba(${paper},0.6)`); g.addColorStop(1, `rgba(${paper},0)`);
    X.fillStyle = g; X.beginPath(); X.arc(0, 0, 1, 0, TAU); X.fill(); X.restore();
    X.fillStyle = ink; notebookText(text, 0, 0, maxW, lineH(f));
    X.restore();
    return hh + 10;
  };
  if (k === 'preface') {
    block(notes[0] || '', leftTextX, pageY + 70, pageW - 50, 0.006, 17);
    block(notes[1] || '', rightTextX, pageY + 112, pageW - 50, -0.006, 17);
  } else if (notes.length) {
    block(notes[0], leftTextX - 3, pageY + pageH - 64 - (notes[0].length > 140 ? 24 : 0), pageW * 0.78, mood >= 2 ? -0.02 : 0.006, fs);
    let yy = pageY + 130;
    notes.slice(1).forEach((t, i) => { yy += block(t, rightTextX - 2, yy, pageW * 0.64, (mood >= 2 ? 0.015 : -0.005) * (i % 2 ? -1 : 1), fs) + 4; });
  }
  if (c.note) {
    X.save(); X.translate(rightTextX - 6, pageY + pageH - 16); X.rotate(-0.04);
    X.direction = 'rtl'; X.textAlign = 'right'; X.fillStyle = red; X.font = `bold 16px ${HAND}`;
    X.fillText(c.note, 0, 0); X.restore();
  }

  // خون: فصل ۱ هیچ؛ فصل ۲ فقط عکس پس‌زمینه؛ فصل ۳ علاوه بر عکس، با پیشرفت بیشتر می‌شود
  if (mood >= 3) {
    const n = mood - 2; // ۱ تا ۳
    const edge = [[0.10, 0.88], [0.90, 0.10], [0.52, 0.93], [0.93, 0.62], [0.06, 0.45]];
    for (let i = 0; i < n + 1; i++) {
      const e = edge[Math.floor(rnd() * edge.length)];
      bloodSplat(leftX + e[0] * (pageW * 2 + 10), pageY + e[1] * pageH, 9 + rnd() * 9 * n, rnd, rnd() < 0.6);
    }
    if (mood >= 4) fingerSmear(rightX + pageW * 0.7 + rnd() * 20, pageY + pageH * 0.84, 36 + rnd() * 20, 1.2 + rnd() * 0.5, rnd);
  }

  X.restore();
}

// خطا هیچ‌وقت نباید بازی را قفل کند: کارت رد می‌شود و پیام خطا چند ثانیه نشان داده می‌شود.
function cardFail(err) {
  try { console.error('card error', err); } catch (_) {}
  cardErrMsg = String((err && err.message) || err).slice(0, 90);
  try { X.setTransform(DPR, 0, 0, DPR, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.shadowBlur = 0; X.direction = 'rtl'; } catch (_) {}
  seenCards.add(cardQueue.shift());
  snapKey = '';
  if (!cardQueue.length) {
    mode = cardReturn;
    if (!cardPadWasHidden) PAD.classList.remove('hide');
    tip('cardErr' + Date.now(), 'خطا در دفتر: ' + cardErrMsg, 420);
  } else cardShownAt = performance.now();
}

let snapKey = '', snapCanvas = null;
function cardReady(mood) { // فونت و عکس‌ها آماده‌اند؟ (تا آماده نشده‌اند، عکس فوری نمی‌گیریم)
  const sk = sketchCache[cardQueue[0]];
  if (sk && sk.temp) return false;
  const fontOk = !document.fonts || !document.fonts.check || document.fonts.check("16px 'Aref Ruqaa'", 'ا');
  return fontOk && !!nbImage(mood);
}
function drawCard() {
  const k = cardQueue[0], c = CARDS[k];
  if (!c) return;
  try {
    const mood = c.mood || 0;
    if (snapKey === k && snapCanvas && snapCanvas.width === CV.width && snapCanvas.height === CV.height) {
      X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(snapCanvas, 0, 0); X.restore();
    } else {
      drawNotebookSpread(mood);
      if (cardReady(mood)) { // صفحه فقط یک بار کشیده می‌شود؛ بعد از آن فقط یک تصویر است
        if (!snapCanvas) snapCanvas = document.createElement('canvas');
        snapCanvas.width = CV.width; snapCanvas.height = CV.height;
        snapCanvas.getContext('2d').drawImage(CV, 0, 0);
        snapKey = k;
      }
    }
    // راهنمای پایین صفحه (چشمک‌زن) روی تصویر
    X.save(); X.setTransform(DPR, 0, 0, DPR, 0, 0);
    X.direction = 'rtl'; X.textAlign = 'center'; X.font = '13px Vazirmatn';
    const waited = performance.now() - cardShownAt > 450;
    X.fillStyle = `rgba(255,255,255,${waited ? 0.48 + 0.22 * Math.sin(anim * 0.1) : 0.18})`;
    X.fillText('برای ورق زدن لمس کن' + (cardQueue.length > 1 ? ' · ' + fa(cardQueue.length - 1) + ' صفحه دیگر' : ''), W / 2, H - 14);
    X.restore();
  } catch (err) { cardFail(err); }
}
