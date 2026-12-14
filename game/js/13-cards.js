'use strict';

// ============================================================
// دفتر شروین ۱ — یادداشت‌ها پیش از نخستین رویارویی با هر دشمن
// مسیر فروپاشی: آغاز محتاطانه → خشم در فصل دوم → وسواس و جنون در فصل سوم
// ترتیب باس‌ها: کیان (مرحله اول)، خندانور (مرحله دوم)، ققنوس زمان (مرحله سوم)
// ============================================================

const CARDS = {
  // فصل اول: هنوز تلاش می‌کند منطقی و منصف باشد.
  human:   {n:'آدم‌ها', r:'E', mood:0, t:['تفنگ دارند. از چیزی می‌ترسند که نمی‌فهمند. فعلاً لازم نیست بکشیشان.', 'فقط جلوی راهم را نگیرند. همین.']},
  bird:    {n:'پرنده‌ی زمان', r:'D', old:'E', mood:0, t:['اول جیغ می‌کشد، بعد شیرجه می‌زند. حواست به آسمان باشد.', 'لعنتی... صدایش هنوز توی سرم است.']},
  agent:   {n:'مأمور سرنوشت', r:'D', mood:0, t:['صورت ندارند. اسم ندارند. فقط دستور می‌گیرند و می‌کشند.', 'نمی‌دانم چه چیزی از آن‌ها باقی مانده. شاید هیچ‌وقت چیزی نبوده‌اند.']},
  shield:  {n:'سپردار', r:'C', old:'D', mood:1, t:['سه بار از روبه‌رو زدمش. سه بار! انگار دارم به دیوار مشت می‌زنم.', 'برو پشتش. لعنتی، چرا هیچ‌چیز آسان نیست؟']},
  phantom: {n:'سایه', r:'B', old:'C', mood:1, t:['فکر می‌کنی فرار کرده؟ نه. پشت سرت است. همیشه پشت سرت است.', 'از این چیزها متنفرم. حتی وقتی می‌میرند، باز هم تمام نمی‌شوند.']},
  lunger:  {n:'شکارچی', r:'B', mood:1, t:['یک‌دفعه می‌پرد. اگر جاخالی ندهی، کارت تمام است.', 'یک بار دیگر غافلگیرم کند، قسم می‌خورم تکه‌تکه‌اش می‌کنم.']},
  slower:  {n:'زمان‌بند', r:'A', old:'B', mood:1, t:['گلوله‌ی آبی‌اش زمان را می‌دزدد. یک بار گیرش افتادم. دیگر هرگز.', 'چرا باید همه‌چیز علیه من باشد؟ حتی خود زمان؟']},
  hunter:  {n:'شکارچیِ زمان‌بند', r:'S', old:'A', mood:1, t:['هم می‌پرد، هم زمان را از من می‌گیرد. چه موجود کثافتی!', 'دیگر نمی‌خواهم فرار کنم. این بار من شکارچی‌ام.']},

  // باس مرحله اول: کیان — خشم هست، اما هنوز کنترل و هدف دارد.
  kian:    {n:'کیان', r:'S', mood:1, t:['ضربه‌ی سریع، ضربه‌ی سنگین، موج شمشیر. الگویش را حفظ کرده‌ام.', 'فکر می‌کند می‌تواند جلوی من را بگیرد؟ همه‌شان همین فکر را می‌کنند.']},

  // مرحله دوم: خندانور — خشم شخصی و نفرت آشکارتر می‌شود.
  dog:     {n:'سگِ خندانور', r:'B', mood:2, t:['تا این سگ زنده است، صاحبش آسیب نمی‌بیند.', 'حتی این حیوان هم باید جلوی من بایستد؟ کنار برو، لعنتی!']},
  khand:   {n:'خندانور', r:'SS', old:'S', mood:2, t:['اول سگش را از سر راهم بردارم. بعد نوبت خودش است.', 'باز هم می‌خندد... چرا لعنتی دست از خندیدن برنمی‌دارد؟', 'یک روز آن خنده را از صورتش پاک می‌کنم.']},

  // مرحله سوم: ققنوس زمان — وسواس، درماندگی و فروپاشی کامل.
  phoenix: {n:'ققنوس زمان', r:'SS', mood:3, t:['لعنتی! هر بار می‌کشمش، دوباره زنده می‌شود!', 'قوی‌تر برمی‌گردد... انگار از زجر دادن من لذت می‌برد.', 'دیگر نمی‌خواهم بفهمم چطور باید کشتش. فقط می‌خواهم برای همیشه خاموش شود.'], note:'اگر این را می‌خوانی... باز هم نتوانستم.'}
};

const HAND = "'Aref Ruqaa', Vazirmatn, serif";
const ENGLISH_HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";

if (document.fonts && document.fonts.load) {
  document.fonts.load("20px 'Aref Ruqaa'", 'ا');
  document.fonts.load("700 30px 'Aref Ruqaa'", 'ا');
}

let cardQueue = [], cardReturn = 'play', cardT = 0, cardPadWasHidden = false, seenCards = new Set();

try {
  seenCards = new Set(JSON.parse(localStorage.getItem('zf_cards') || '[]'));
} catch (_) {}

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
  try {
    localStorage.removeItem('zf_cards');
  } catch (_) {}
}

function openCards() {
  cardQueue = [];
  if (mode !== 'play' && mode !== 'talk') return;

  for (const e of enemies) {
    const k = cardKey(e);
    if (!seenCards.has(k) && !cardQueue.includes(k)) {
      cardQueue.push(k);
    }
  }

  if (!cardQueue.length) return;

  cardReturn = mode;
  mode = 'card';
  cardT = 0;
  cardPadWasHidden = PAD.classList.contains('hide');
  PAD.classList.add('hide');
  releaseInputs();
}

function cardAdvance() {
  if (mode !== 'card' || cardT < 30) return;

  seenCards.add(cardQueue.shift());

  if (!testMode) {
    try {
      localStorage.setItem('zf_cards', JSON.stringify([...seenCards]));
    } catch (_) {}
  }

  cardT = 0;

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

function drawNotebookScribbles(x, y, w, h, mood, pageSide) {
  // تراکم نوشته‌های انگلیسی: متن‌ها عمداً ریز و پیوسته‌اند و نقش بافت بصری دارند.
  const lines = [
    'the same sound again and again / keep the sequence in mind',
    'I have seen this before but the details refuse to stay',
    'observe the movement first / do not waste another attempt',
    'there is always a reason behind the pattern / find it',
    'the light changes before the attack / perhaps that matters',
    'I should write this down before the memory disappears',
    'not the first time / certainly not the last time',
    'something is wrong with the way time moves around them',
    'count the steps / watch the hands / listen carefully',
    'I cannot trust what I remember anymore',
    'a different approach may reveal what I missed',
    'the answer must be here somewhere between these lines',
    'do not confuse fear with caution / stay focused',
    'every failure leaves a mark / every mark is a warning',
    'I need to understand what they are protecting',
    'the same question returns whenever I close my eyes'
  ];

  // دو فضای خالی نامنظم در هر صفحه برای نقاشی زغالی آینده.
  // این نواحی عمداً قاب ندارند؛ فقط لبه‌های بسیار کم‌رنگ کاغذی دارند.
  const zones = pageSide === 'left'
    ? [
        {
          x: x + w * 0.10,
          y: y + h * 0.20,
          w: w * 0.31,
          h: h * 0.25
        },
        {
          x: x + w * 0.53,
          y: y + h * 0.59,
          w: w * 0.34,
          h: h * 0.25
        }
      ]
    : [
        {
          x: x + w * 0.12,
          y: y + h * 0.19,
          w: w * 0.30,
          h: h * 0.19
        },
        {
          x: x + w * 0.56,
          y: y + h * 0.51,
          w: w * 0.30,
          h: h * 0.17
        }
      ];

  const inZone = (px, py) => zones.some(z =>
    px > z.x - 5 &&
    px < z.x + z.w + 5 &&
    py > z.y - 7 &&
    py < z.y + z.h + 7
  );

  X.save();
  X.direction = 'ltr';
  X.textAlign = 'left';
  X.textBaseline = 'alphabetic';

  const baseAlpha = mood === 0
    ? 0.48
    : mood === 1
      ? 0.52
      : mood === 2
        ? 0.57
        : 0.63;

  const ink = mood >= 3
    ? `rgba(48,24,22,${baseAlpha})`
    : mood >= 2
      ? `rgba(56,37,29,${baseAlpha})`
      : `rgba(48,42,34,${baseAlpha})`;

  let row = 0;

  for (let py = y + 22; py < y + h - 12; py += 15 + (row % 3)) {
    const offset = (row % 2) * 11 + (row % 4) * 3;
    let px = x + 12 + offset;

    while (px < x + w - 13) {
      const phrase = lines[
        (row * 3 + Math.floor(px / 37) + (pageSide === 'right' ? 5 : 0)) % lines.length
      ];

      const cut = 15 + ((row * 11 + Math.floor(px)) % 34);
      const fragment = phrase.slice(0, Math.min(phrase.length, cut));

      if (!inZone(px, py)) {
        X.save();
        X.translate(px, py);
        X.rotate(((row % 5) - 2) * (mood >= 2 ? 0.012 : 0.007));

        X.font = `${8 + ((row + Math.floor(px)) % 3)}px ${ENGLISH_HAND}`;
        X.fillStyle = ink;
        X.fillText(fragment, 0, 0);

        X.restore();
      }

      px += 83 + ((row * 13 + Math.floor(px)) % 37);
    }

    row++;
  }

  // ردّ مداد و حاشیه‌نویسی‌های پراکنده
  X.strokeStyle = mood >= 3
    ? 'rgba(105,24,22,0.42)'
    : 'rgba(67,48,35,0.28)';

  X.lineWidth = mood >= 2 ? 1.15 : 0.75;

  for (let i = 0; i < (mood >= 2 ? 9 : 5); i++) {
    const sx = x + 18 + ((i * 71 + 29) % (w - 36));
    const sy = y + 18 + ((i * 53 + 17) % (h - 36));

    if (inZone(sx, sy)) continue;

    X.beginPath();
    X.moveTo(sx, sy);
    X.quadraticCurveTo(
      sx + 8,
      sy - 5 - (i % 4),
      sx + 20 + (i % 7),
      sy + 2
    );
    X.stroke();
  }

  // لکه‌های جوهر و حاشیه‌نویسی‌ها
  if (mood >= 1) {
    X.fillStyle = mood >= 3
      ? 'rgba(105,20,20,0.48)'
      : 'rgba(76,45,33,0.30)';

    X.font = `${mood >= 2 ? 11 : 9}px ${ENGLISH_HAND}`;

    const marginWords = mood >= 3
      ? ['NO MORE', 'WHY?', 'again...']
      : mood === 2
        ? ['not again', 'I know', 'why him?']
        : ['remember', 'check this', 'careful'];

    marginWords.forEach((s, i) => {
      const sx = x + 17 + ((i * 113 + 23) % (w - 45));
      const sy = y + h - 17 - i * 19;

      if (!inZone(sx, sy)) {
        X.save();
        X.translate(sx, sy);
        X.rotate((i - 1) * 0.045);
        X.fillText(s, 0, 0);
        X.restore();
      }
    });
  }

  // لبه‌ی محو محل نقاشی‌ها؛ نه قاب گرافیکی و نه تصویر آماده.
  zones.forEach(z => {
    X.save();

    X.strokeStyle = mood >= 3
      ? 'rgba(75,35,28,0.16)'
      : 'rgba(80,65,48,0.13)';

    X.lineWidth = 0.8;
    X.setLineDash([2, 4]);

    X.beginPath();
    X.moveTo(z.x + 5, z.y + 2);
    X.lineTo(z.x + z.w - 8, z.y);
    X.lineTo(z.x + z.w, z.y + z.h * 0.45);
    X.lineTo(z.x + z.w - 4, z.y + z.h - 3);
    X.lineTo(z.x + 9, z.y + z.h);
    X.lineTo(z.x, z.y + z.h * 0.55);
    X.closePath();
    X.stroke();

    X.setLineDash([]);
    X.restore();
  });

  X.restore();
}

function drawNotebookSpread(mood) {
  const margin = 35;

  const bookX = margin;
  const bookY = 28;
  const bookW = W - margin * 2;
  const bookH = H - 78;

  const half = bookW / 2;

  const leftX = bookX + 5;
  const rightX = bookX + half + 2;

  const pageY = bookY + 5;
  const pageH = bookH - 10;
  const pageW = half - 7;

  X.save();
  X.setTransform(DPR, 0, 0, DPR, 0, 0);

  X.fillStyle = '#090706';
  X.fillRect(0, 0, W, H);

  // جلد چرمی و سایه‌ی سنگین دفتر
  X.shadowColor = 'rgba(0,0,0,0.82)';
  X.shadowBlur = 25;
  X.shadowOffsetY = 9;

  X.fillStyle = mood >= 3 ? '#1b100e' : '#302016';

  X.beginPath();
  X.roundRect(
    bookX - 8,
    bookY - 6,
    bookW + 16,
    bookH + 12,
    8
  );
  X.fill();

  X.shadowBlur = 0;
  X.shadowOffsetY = 0;

  // لبه‌های فرسوده‌ی جلد
  X.strokeStyle = 'rgba(190,151,105,0.30)';
  X.lineWidth = 1.2;

  X.beginPath();
  X.roundRect(
    bookX - 4,
    bookY - 2,
    bookW + 8,
    bookH + 4,
    6
  );
  X.stroke();

  notebookPageTexture(leftX, pageY, pageW, pageH, mood);
  notebookPageTexture(rightX, pageY, pageW, pageH, mood);

  // عطف، فرورفتگی کاغذ و سایه‌ی طبیعی میان صفحات
  const spine = bookX + half;

  const fold = X.createLinearGradient(
    spine - 19, 0,
    spine + 19, 0
  );

  fold.addColorStop(0, 'rgba(55,30,15,0.01)');
  fold.addColorStop(0.5, 'rgba(45,23,13,0.42)');
  fold.addColorStop(1, 'rgba(55,30,15,0.01)');

  X.fillStyle = fold;
  X.fillRect(spine - 19, pageY, 38, pageH);

  // هر دو صفحه از نوشته‌های انگلیسی ریز و پیوسته پر می‌شوند.
  // فضاهای خالی فقط برای نقاشی‌های زغالی آینده نگه داشته شده‌اند.
  drawNotebookScribbles(leftX, pageY, pageW, pageH, mood, 'left');
  drawNotebookScribbles(rightX, pageY, pageW, pageH, mood, 'right');

  const c = CARDS[cardQueue[0]];

  if (!c) {
    X.restore();
    return;
  }

  const ink = mood >= 3
    ? '#321714'
    : mood >= 2
      ? '#3c2118'
      : '#38291d';

  const red = mood >= 2 ? '#7b1718' : '#75412c';

  const leftTextX = leftX + pageW - 19;
  const rightTextX = rightX + pageW - 20;

  // دو یا سه یادداشت فارسی کوچک؛ روی بافت انگلیسی
  const notes = c.t || [];

  const noteStyle = (text, x, y, maxW, rotate, size) => {
    X.save();

    X.translate(x, y);
    X.rotate(rotate);

    X.direction = 'rtl';
    X.textAlign = 'right';
    X.textBaseline = 'alphabetic';

    // زمینه‌ی بسیار لطیف برای خوانایی متن فارسی
    X.fillStyle = mood >= 3
      ? 'rgba(230,205,177,0.30)'
      : 'rgba(245,229,199,0.42)';

    X.fillRect(-maxW - 5, -size - 7, maxW + 10, size + 17);

    X.fillStyle = ink;
    X.font = `${mood >= 2 ? 'bold ' : ''}${size}px ${HAND}`;

    notebookText(text, 0, 0, maxW, size + 7);

    X.restore();
  };

  // صفحه‌ی چپ: یادداشت اول
  X.save();

  X.direction = 'rtl';
  X.textAlign = 'right';

  X.fillStyle = mood >= 2
    ? 'rgba(100,30,24,0.70)'
    : 'rgba(65,48,32,0.62)';

  X.font = `15px ${HAND}`;
  X.fillText('دفتر مشاهدات', leftTextX, pageY + 31);

  X.restore();

  if (notes[0]) {
    noteStyle(
      notes[0],
      leftTextX - 3,
      pageY + pageH - 62,
      pageW * 0.72,
      mood >= 2 ? -0.025 : 0.008,
      mood >= 2 ? 17 : 16
    );
  }

  // صفحه‌ی راست: نام دشمن
  X.save();

  X.direction = 'rtl';
  X.textAlign = 'right';

  X.fillStyle = mood >= 2
    ? 'rgba(90,35,25,0.72)'
    : 'rgba(60,45,30,0.62)';

  X.font = `14px ${HAND}`;
  X.fillText('یادداشت شخصی', rightTextX, pageY + 31);

  X.fillStyle = ink;
  X.font = `${mood >= 2 ? 'bold ' : ''}27px ${HAND}`;
  X.fillText(c.n, rightTextX, pageY + 68);

  X.restore();

  // رتبه به شکل دست‌نویس؛ رتبه‌ی قبلی واقعاً خط می‌خورد.
  X.save();

  X.direction = 'ltr';
  X.textAlign = 'left';

  X.fillStyle = mood >= 2
    ? 'rgba(105,25,22,0.84)'
    : 'rgba(75,48,29,0.78)';

  X.font = `italic ${mood >= 2 ? 18 : 16}px ${ENGLISH_HAND}`;

  const rankY = pageY + 91;

  X.fillText('Danger: ' + (c.r || '?'), rightX + 22, rankY);

  if (c.old) {
    const oldX = rightX + 140;

    X.font = `italic 14px ${ENGLISH_HAND}`;
    X.fillStyle = 'rgba(75,48,29,0.65)';
    X.fillText(c.old, oldX, rankY - 1);

    X.strokeStyle = mood >= 2
      ? 'rgba(125,20,20,0.9)'
      : 'rgba(110,45,30,0.8)';

    X.lineWidth = mood >= 2 ? 2 : 1.4;

    X.beginPath();
    X.moveTo(oldX - 2, rankY - 8);
    X.lineTo(oldX + 22, rankY + 1);
    X.stroke();
  }

  X.restore();

  // یادداشت دوم و سوم
  if (notes[1]) {
    noteStyle(
      notes[1],
      rightTextX - 2,
      pageY + pageH * 0.47,
      pageW * 0.70,
      mood >= 2 ? 0.022 : -0.006,
      mood >= 2 ? 17 : 16
    );
  }

  if (notes[2]) {
    noteStyle(
      notes[2],
      rightTextX - 3,
      pageY + pageH * 0.77,
      pageW * 0.70,
      mood >= 3 ? -0.045 : 0.014,
      mood >= 3 ? 17 : 16
    );
  }

  // یادداشت پایانی ققنوس
  if (c.note) {
    X.save();

    X.translate(rightTextX - 8, pageY + pageH - 19);
    X.rotate(-0.045);

    X.direction = 'rtl';
    X.textAlign = 'right';

    X.fillStyle = red;
    X.font = `bold 17px ${HAND}`;
    X.fillText(c.note, 0, 0);

    X.restore();
  }

  // در فصل‌های پایانی لکه‌ها و خط‌خوردگی‌ها بیشتر می‌شوند.
  if (mood >= 2) {
    X.save();

    X.strokeStyle = mood >= 3
      ? 'rgba(110,18,18,0.62)'
      : 'rgba(110,35,27,0.42)';

    X.lineWidth = mood >= 3 ? 2.2 : 1.4;

    X.beginPath();

    X.moveTo(rightX + 24, pageY + pageH * 0.39);
    X.lineTo(rightX + 110, pageY + pageH * 0.37);

    X.moveTo(leftX + pageW * 0.58, pageY + pageH * 0.16);
    X.lineTo(leftX + pageW * 0.82, pageY + pageH * 0.18);

    X.stroke();
    X.restore();
  }

  // راهنمای ورق زدن بیرون از خود دفتر
  X.textAlign = 'center';
  X.font = '13px Vazirmatn';

  X.fillStyle = `rgba(255,255,255,${cardT < 30 ? 0.18 : 0.48 + 0.22 * Math.sin(anim * 0.1)})`;

  X.fillText(
    'برای ورق زدن لمس کن' +
    (cardQueue.length > 1 ? ' · ' + fa(cardQueue.length - 1) + ' صفحه دیگر' : ''),
    W / 2,
    H - 17
  );

  X.restore();
}

function drawCard() {
  const k = cardQueue[0];
  const c = CARDS[k];

  if (!c) return;

  drawNotebookSpread(c.mood || 0);
}