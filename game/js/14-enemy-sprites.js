'use strict';

// ============================================================
// اسپریت دشمن‌ها (هم‌سبک شروین). اگر اطلس بارگذاری نشود یا دشمنی اطلس نداشته باشد
// (خندانور، سگ، ققنوس)، همان رسم کدی قدیمی کار می‌کند.
// ============================================================
const EnemySprites = (() => {
  const GH = {agent:56, human:56, shield:56, phantom:56, lunger:56, slower:56, hunter:56, kian:78, bird:48}; // ارتفاع در بازی
  const atl = {};
  for (const t in ENEMY_ATLAS) {
    const im = new Image(), url = ENEMY_ATLAS[t].file;
    im.crossOrigin = 'anonymous';
    im.onerror = () => { if (im.crossOrigin) { im.onerror = () => { atl[t].err = true; }; im.crossOrigin = null; im.removeAttribute('crossorigin'); im.src = url + '?r=1'; } };
    im.src = url;
    atl[t] = {im, white:null, red:null, err:false, born:performance.now()};
  }
  const ok = t => atl[t] && atl[t].im.complete && atl[t].im.naturalWidth > 0;

  function typeOf(e) {
    if (e.dog || e.khand || e.phoenix) return null;
    if (e.kian) return 'kian';
    if (e.fly) return 'bird';
    if (e.shield) return 'shield';
    if (e.phantom) return 'phantom';
    if (e.slower) return e.lunger ? 'hunter' : 'slower';
    if (e.lunger) return 'lunger';
    return e.human ? 'human' : 'agent';
  }
  // نسخه‌ی تک‌رنگ (سفید برای ضربه، قرمز برای خشم) یک بار ساخته می‌شود
  function tinted(t, color) {
    const a = atl[t], k = color === '#fff' ? 'white' : 'red';
    if (!a[k]) {
      const c = document.createElement('canvas'); c.width = a.im.naturalWidth; c.height = a.im.naturalHeight;
      const g = c.getContext('2d'); g.drawImage(a.im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
      a[k] = c;
    }
    return a[k];
  }
  // کدام فریم؟
  const KO = {agent:'B5', human:'B5', shield:'B5', phantom:'B5', lunger:'B5', slower:'B5', hunter:'B5', kian:'C3', bird:'B4'};
  const DEAD = {agent:'B6', human:'B6', shield:'B6', phantom:'B6', lunger:'B6', slower:'B5', hunter:'B6', kian:'C4', bird:'B5'};
  function pick(e, t) {
    const st = e.state;
    if (st === 'dead' || st === 'dying') return DEAD[t];
    if (st === 'ko') return KO[t];
    const flashing = e.flash > 0;
    // چهار فاز: گام اول، گام دوم، و همان دو فاز با پای مقابل (نیمهٔ پایین بدن آینه می‌شود)
    const wk = Math.floor((e.walkT || 0) / 1.15) % 4, rn = Math.floor((e.walkT || 0) / 0.95) % 4;
    const walk = ['A2', 'A3', 'A2m', 'A3m'][wk], run = ['A4', 'A5', 'A4m', 'A5m'][rn];
    if (t === 'bird') {
      if (flashing) return 'A6';
      if (st === 'alert') return 'B1';
      if (st === 'dive') return 'B2';
      if (st === 'recover' || st === 'retreat') return 'B3';
      return ['A1', 'A2', 'A3', 'A4'][Math.floor((e.walkT || 0) * 0.9) % 4];
    }
    if (t === 'kian') {
      if (st === 'kianSlashWindup') return 'B1';
      if (st === 'kianSlash') return 'B2';
      if (st === 'kianHeavyWindup') return 'B3';
      if (st === 'kianHeavy') return 'B4';
      if (st === 'kianWaveWindup') return 'B5';
      if (st === 'kianRecover') return 'B6';
      if (flashing) return 'C1';
      if (st === 'kianChoose') return run;
      if (st === 'kianAssess' || st === 'patrol') return (e.walkT || 0) > 0.01 ? walk : 'A1';
      return 'A1';
    }
    const shooter = t === 'slower' || t === 'hunter';
    // بعد از شلیک چند فریم حالت پس‌زدن
    if (e._ps === 'shootWindup' && st !== 'shootWindup') e._recoil = 10;
    e._ps = st;
    if (e._recoil > 0) { e._recoil--; return (t === 'agent' || t === 'human') ? 'B4' : 'B3'; }
    if (st === 'shootWindup') return (t === 'agent' || t === 'human') ? 'B3' : (t === 'hunter' ? 'B2' : 'B1');
    if (st === 'lungeWindup') return 'B1';
    if (st === 'lunge') return 'B2';
    if (st === 'windup') return t === 'lunger' || t === 'hunter' ? 'B1' : 'B1';
    if (st === 'attack') return (t === 'lunger' || t === 'hunter') ? 'B4' : 'B2';
    if (st === 'blinkOut') return 'B3';
    if (st === 'recover' && (t === 'lunger' || t === 'hunter') && e.lungeCd > 100) return 'B3';
    const broken = t === 'shield' && e.shieldBroken;
    if (st === 'stun' || (flashing && (st === 'patrol' || st === 'chase' || st === 'alert' || st === 'recover' || st === 'retreat'))) return 'A6';
    if (broken) return 'A6';
    if (st === 'chase' || st === 'retreat') return run;
    if (st === 'patrol') return (e.walkT || 0) > 0.01 && Math.abs(e.vx || 0) + 1 > 0 ? walk : 'A1';
    return 'A1';
  }

  // خط جدا کردن بالاتنه و پا (کسری از ارتفاع ایستاده، از کف پا)
  const SPLIT = {agent:0.45, human:0.40, slower:0.45, shield:0.34, phantom:0.30, lunger:0.28, hunter:0.28, kian:0.30};
  // ستون‌هایی که آینه می‌شوند (نسبت به لنگر): برای سپردار فقط پاها، نه سپر
  const COLS = {shield:[-90, 30]};
  function blit(img, fr, mirror, t) {
    const [sx, sy, w, h, ax, ay, , , hp] = fr, hip = hp == null ? ax : hp; // محور آینه: وسط لگن، نه کف پا
    if (!mirror || !SPLIT[t]) { X.drawImage(img, sx, sy, w, h, -ax, -ay, w, h); return; }
    const sh = Math.max(1, Math.min(h - 1, Math.round(ay - SPLIT[t] * 200)));            // ارتفاع بخش بالا
    X.drawImage(img, sx, sy, w, sh, -ax, -ay, w, sh);                                       // بالاتنه
    const c = COLS[t], x0 = c ? Math.max(0, Math.round(ax + c[0])) : 0, x1 = c ? Math.min(w, Math.round(ax + c[1])) : w;
    if (x0 > 0) X.drawImage(img, sx, sy + sh, x0, h - sh, -ax, sh - ay, x0, h - sh);       // بخش بدون آینه (چپ)
    if (x1 < w) X.drawImage(img, sx + x1, sy + sh, w - x1, h - sh, x1 - ax, sh - ay, w - x1, h - sh); // (راست)
    if (x1 > x0) {                                                                          // پاها: آینه نسبت به لنگر
      X.save(); X.scale(-1, 1);
      X.drawImage(img, sx + x0, sy + sh, x1 - x0, h - sh, ax - 2 * hip + x0, sh - ay, x1 - x0, h - sh);
      X.restore();
    }
  }
  function draw(e) {
    const t = typeOf(e);
    if (!t || !ATLAS_OK(t)) return false;
    const a = atl[t], man = ENEMY_ATLAS[t], H = GH[t], sg = H / man.stand;
    const dead = e.state === 'dead' || e.state === 'ko' || e.state === 'dying', down = dead;
    let name = pick(e, t), mir = false;
    if (name.endsWith('m')) { mir = true; name = name.slice(0, -1); }
    const fr = man.frames[name] || man.frames.A1;
    const [sx, sy, w, h, ax, ay, hx, hy] = fr;
    let fx, fy;
    if (t === 'bird') { fx = eCx(e); fy = e.y + 10; if (fx < camX - 100 || fx > camX + W + 100) return true; }
    else {
      const EW = e.kian ? eW(e) : 22, EH = e.kian ? eH(e) : 30;
      if (e.x + EW < camX - 120 || e.x > camX + W + 120) return true;
      fx = e.x + EW / 2; fy = e.y + EH + 1;
    }
    // سایه
    if (!down && t !== 'bird') { X.fillStyle = 'rgba(0,0,0,0.45)'; X.beginPath(); X.ellipse(fx, fy, (e.kian ? 25 : 12), (e.kian ? 6 : 3), 0, 0, TAU); X.fill(); }
    else if (!down && t === 'bird') { const k = clamp(1 - (GROUND - fy) / 240, 0.25, 1); X.fillStyle = `rgba(0,0,0,${0.32 * k})`; X.beginPath(); X.ellipse(fx, GROUND + 1, 13 * k, 3 * k, 0, 0, TAU); X.fill(); }
    const flashW = e.flash > 0 && e.flash % 4 < 2;
    X.save();
    const walking = t !== 'bird' && /^A[2-5]$/.test(name); // پرش کوچک موقع راه رفتن و دویدن
    X.translate(fx, fy - (walking ? Math.abs(Math.sin((e.walkT || 0) * 1.9)) * 1.3 : 0));
    if (t === 'slower' && e.state === 'dead') X.rotate(-(e.f || 1) * 1.45); // این اطلس فریم «افتاده» ندارد: همان فریم نشسته، خوابانده می‌شود
    X.scale((e.f || 1) * sg, sg);
    blit(flashW ? tinted(t, '#fff') : a.im, fr, mir, t);
    const rage = Math.min(0.4, (typeof kills === 'number' ? kills : 0) * 0.04);
    if (rage > 0.05 && !flashW && !down) { X.globalAlpha *= rage * 0.9; blit(tinted(t, '#c83220'), fr, mir, t); }
    X.restore();
    // سایه: چشم‌های سرخ همیشه پیداست (راهنمای بازیکن)
    if (t === 'phantom' && !down && e.state !== 'blinkOut') {
      const ex = fx + (e.f || 1) * hx * sg, ey = fy + hy * sg + 3 * sg;
      X.save(); X.globalAlpha = 1; X.globalCompositeOperation = 'lighter';
      X.fillStyle = `rgba(255,70,50,${0.6 + 0.35 * Math.sin(anim * 0.2)})`;
      X.beginPath(); X.arc(ex - (e.f || 1) * 1.6, ey, 1.5, 0, TAU); X.arc(ex + (e.f || 1) * 2.2, ey, 1.5, 0, TAU); X.fill();
      X.fillStyle = 'rgba(255,70,50,0.16)'; X.beginPath(); X.arc(ex, ey, 6, 0, TAU); X.fill();
      X.restore();
    }
    // نوار جان، علامت‌ها
    const top = fy - H - (t === 'bird' ? -H * 0.3 : 0);
    if (e.hp > 0 && !down && (e.kian || e.hp < e.maxHp)) {
      const bw = e.kian ? 80 : 22, bx = fx - bw / 2, by = e.kian ? top - 6 : top - 4;
      X.fillStyle = 'rgba(0,0,0,0.75)'; X.fillRect(bx - 1, by - 1, bw + 2, e.kian ? 6 : 5);
      X.fillStyle = e.kian ? (e.phase2 ? '#b6c7d6' : '#9a6b5e') : '#c8422a'; X.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), e.kian ? 4 : 3);
    }
    if (e.state === 'alert' && !down) {
      X.font = 'bold 18px Vazirmatn'; X.textAlign = 'center'; X.fillStyle = '#ff4040';
      X.shadowColor = 'rgba(0,0,0,0.8)'; X.shadowBlur = 4; X.fillText('!', fx, top - (e.kian ? 12 : 6)); X.shadowBlur = 0;
    }
    if ((e.state === 'kianSlashWindup' || e.state === 'kianHeavyWindup' || e.state === 'kianWaveWindup') && !down) {
      X.font = 'bold 16px Vazirmatn'; X.textAlign = 'center'; X.fillStyle = 'rgba(190,210,225,0.9)'; X.fillText('!', fx, top - 12);
    }
    if (e.state === 'stun') {
      for (let i = 0; i < 3; i++) { const q = anim * 0.15 + i * 2.1; X.fillStyle = '#ffe070'; X.beginPath(); X.arc(fx + Math.cos(q) * 9, top + Math.sin(q) * 2.5, 1.6, 0, TAU); X.fill(); }
    }
    if (e.state === 'ko') {
      X.font = 'bold 13px Vazirmatn'; X.textAlign = 'center'; X.fillStyle = 'rgba(232,111,181,0.8)';
      X.fillText('z', fx + 8, fy - 22 + Math.sin(anim * 0.08) * 3);
    }
    return true;
  }
  function ATLAS_OK(t) { return !!ENEMY_ATLAS[t] && ok(t); }
  // آماده است؟ (یا نوع بدون اطلس، یا خطا/تأخیر بیش از ۵ ثانیه)
  function readyFor(key) {
    const m = {human:'human', agent:'agent', shield:'shield', phantom:'phantom', lunger:'lunger', slower:'slower', hunter:'hunter', kian:'kian', bird:'bird'};
    const t = m[key]; if (!t) return true;
    return ok(t) || atl[t].err || performance.now() - atl[t].born > 5000;
  }
  return {draw, readyFor, has: t => !!atl[t], typeOf, active: e => { const t = typeOf(e); return !!t && ATLAS_OK(t); }};
})();
