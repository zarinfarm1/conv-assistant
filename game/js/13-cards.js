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

  if (!cardPadWasHidden) {
    PAD.classList.remove('hide');
  }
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
      px,
      py,
      3 + (i % 5) * 2,
      2 + (i % 3) * 2,
      i * 0.4,
      0,
      TAU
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

  // لکه خون فقط از مرحله دوم به بعد؛ در مرحله سوم پررنگ‌تر و نامنظم‌تر.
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

function drawNotebookScribbles(x, y, w, mood) {
  // تکه‌نوشته‌های انگلیسی حاشیه‌ای؛ مکمل‌اند و متن اصلی فارسی را نمی‌پوشانند.
  const scraps = mood === 0
    ? ['keep moving...', 'there must be a way', 'remember the pattern']
    : mood === 1
      ? ['not again', 'why is this so hard?', 'I need another way']
      : mood === 2
        ? ['I HATE THAT LAUGH', 'no more warnings', 'make it stop']
        : ['DIE. STAY DEAD.', 'WHY WONT IT END', 'I CANT DO THIS AGAIN'];

  X.save();

  X.direction = 'ltr';
  X.textAlign = 'left';
  X.font = `${mood >= 2 ? 16 : 13}px ${ENGLISH_HAND}`;

  X.fillStyle = mood >= 3
    ? 'rgba(105,20,20,0.58)'
    : mood >= 2
      ? 'rgba(100,35,25,0.42)'
      : 'rgba(55,43,32,0.34)';

  const positions = [
    [x + 72, y + 38],
    [x + w - 190, y + 42],
    [x + 72, y + 16]
  ];

  scraps.forEach((s, i) => {
    X.save();

    X.translate(positions[i][0], positions[i][1]);
    X.rotate((i - 1) * (mood >= 2 ? -0.055 : 0.025));

    X.fillText(s, 0, 0);

    X.restore();
  });

  if (mood >= 2) {
    X.strokeStyle = 'rgba(100,25,20,0.45)';
    X.lineWidth = mood >= 3 ? 2.2 : 1.4;

    X.beginPath();
    X.moveTo(x + 65, y + 43);
    X.lineTo(x + 215, y + 37);
    X.stroke();
  }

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

  // سایه و جلد؛ دفتر باز است، نه یک کارت شناور.
  X.shadowColor = 'rgba(0,0,0,0.8)';
  X.shadowBlur = 24;
  X.shadowOffsetY = 9;

  X.fillStyle = mood >= 3 ? '#21120f' : '#302016';

  X.beginPath();
  X.roundRect(bookX - 7, bookY - 5, bookW + 14, bookH + 10, 7);
  X.fill();

  X.shadowBlur = 0;
  X.shadowOffsetY = 0;

  notebookPageTexture(leftX, pageY, pageW, pageH, mood);
  notebookPageTexture(rightX, pageY, pageW, pageH, mood);

  // عطف دفتر و سایه‌ی طبیعی میان دو صفحه
  const spine = bookX + half;

  const fold = X.createLinearGradient(
    spine - 15,
    0,
    spine + 15,
    0
  );

  fold.addColorStop(0, 'rgba(55,30,15,0.02)');
  fold.addColorStop(0.5, 'rgba(45,23,13,0.38)');
  fold.addColorStop(1, 'rgba(55,30,15,0.02)');

  X.fillStyle = fold;
  X.fillRect(spine - 15, pageY, 30, pageH);

  // خط‌خوردگی‌ها و حاشیه‌نویسی‌های انگلیسی
  drawNotebookScribbles(leftX, pageY, pageW, mood);
  drawNotebookScribbles(rightX, pageY, pageW, mood);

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

  const textX = rightX + pageW - 25;
  const textW = pageW - 88;

  // عنوان کوچک، شبیه سرصفحه‌ای که شروین خودش نوشته.
  X.textAlign = 'right';
  X.textBaseline = 'alphabetic';

  X.fillStyle = mood >= 2
    ? 'rgba(90,35,25,0.56)'
    : 'rgba(60,45,30,0.55)';

  X.font = `15px ${HAND}`;
  X.fillText('یادداشت‌های من', textX, pageY + 47);

  // نام دشمن و رتبه‌بندی دست‌نویس شروین؛ رتبه‌های قبلی در صورت تغییر خط می‌خورند.
  X.fillStyle = ink;
  X.font = `${mood >= 2 ? 'bold ' : ''}30px ${HAND}`;
  X.fillText(c.n, textX, pageY + 91);

  // رتبه‌بندی شخصی شروین؛ رتبه‌ی قبلی در صورت ارتقا/تغییر خط می‌خورد.
  // این نشانه بخشی از دفتر است، نه یک نشان یا قاب گرافیکی.
  X.save();

  X.textAlign = 'left';

  X.fillStyle = mood >= 2
    ? 'rgba(105,25,22,0.82)'
    : 'rgba(75,48,29,0.78)';

  X.font = `italic ${mood >= 2 ? 21 : 19}px ${ENGLISH_HAND}`;

  const rankY = pageY + 122;

  X.fillText('Danger: ' + (c.r || '?'), rightX + 30, rankY);

  if (c.old) {
    X.font = `italic 15px ${ENGLISH_HAND}`;
    X.fillStyle = 'rgba(75,48,29,0.58)';

    const oldX = rightX + 164;

    X.fillText(c.old, oldX, rankY - 2);

    X.strokeStyle = mood >= 2
      ? 'rgba(125,20,20,0.9)'
      : 'rgba(110,45,30,0.8)';

    X.lineWidth = mood >= 2 ? 2.2 : 1.5;

    X.beginPath();

    X.moveTo(oldX - 2, rankY - 9);
    X.lineTo(oldX + 24, rankY - 1);

    X.moveTo(oldX, rankY - 3);
    X.lineTo(oldX + 22, rankY - 7);

    X.stroke();
  }

  X.restore();

  // نوشته‌های اصلی؛ از خط مرتب به خط نامنظم و فشرده می‌رسند.
  X.fillStyle = ink;

  X.font = `${
    mood === 0 ? 22 :
    mood === 1 ? 23 :
    mood === 2 ? 24 : 25
  }px ${HAND}`;

  let ty = pageY + 145;

  c.t.forEach((paragraph, i) => {
    X.save();

    if (mood === 0) {
      X.rotate(i % 2 ? -0.003 : 0.002);
    } else if (mood === 1) {
      X.rotate(i % 2 ? -0.012 : 0.009);
    } else {
      X.rotate(i % 2 ? -0.025 : 0.018);
    }

    ty = notebookText(
      paragraph,
      textX,
      ty,
      textW,
      mood >= 2 ? 34 : 31
    ) + (mood >= 2 ? 9 : 5);

    X.restore();
  });

  // یادداشت پایانی ققنوس: با جوهر قرمز و حالتی فشرده‌تر.
  if (c.note) {
    X.save();

    X.translate(textX - 5, pageY + pageH - 45);
    X.rotate(-0.045);

    X.fillStyle = red;
    X.font = `bold 19px ${HAND}`;

    X.fillText(c.note, 0, 0);

    X.restore();
  }

  // سمت چپ عمداً بیشتر خالی می‌ماند تا بعداً تصویرها/طراحی‌های دستی به آن اضافه شوند.
  // در حال حاضر فقط چند خط یادداشت کم‌رنگ، حس دفتر شخصی را حفظ می‌کند.
  X.textAlign = 'left';

  X.fillStyle = mood >= 3
    ? 'rgba(95,20,20,0.55)'
    : 'rgba(65,48,32,0.35)';

  X.font = `${mood >= 2 ? 17 : 15}px ${ENGLISH_HAND}`;

  const marginNote = mood === 0
    ? 'observe first.'
    : mood === 1
      ? 'I am running out of patience.'
      : mood === 2
        ? 'ENOUGH.'
        : 'MAKE IT END.';

  X.save();

  X.translate(leftX + 68, pageY + pageH - 42);
  X.rotate(mood >= 2 ? -0.035 : 0.015);

  X.fillText(marginNote, 0, 0);

  X.restore();

  // راهنمای ورق زدن بیرون از خود دفتر
  X.textAlign = 'center';
  X.font = '13px Vazirmatn';

  X.fillStyle = `rgba(255,255,255,${
    cardT < 30
      ? 0.18
      : 0.48 + 0.22 * Math.sin(anim * 0.1)
  })`;

  X.fillText(
    'برای ورق زدن لمس کن' +
    (cardQueue.length > 1
      ? ' · ' + fa(cardQueue.length - 1) + ' صفحه دیگر'
      : ''),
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