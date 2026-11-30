/* Мой план — логика приложения (версия 2).
   Данные лежат под ключом plan_v1. Старый формат (plan2.html и версия 1) переносится автоматически. */
(function () {
'use strict';

const KEY = 'plan_v1', C = 527.8;
const Cap = window.Capacitor, P = (Cap && Cap.Plugins) || {};
const NATIVE = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

// c — цвет раздела в дневнике (R,G,B)
const MEALS = [{ id: 'b', t: 'Завтрак', s: 'Завтрак', a: 'завтрак', e: '🌅', c: '255,178,63' }, { id: 'l', t: 'Обед', s: 'Обед', a: 'обед', e: '☀️', c: '46,214,140' }, { id: 'd', t: 'Ужин', s: 'Ужин', a: 'ужин', e: '🌙', c: '123,92,255' }, { id: 's', t: 'Перекусы', s: 'Перекус', a: 'перекус', e: '🍎', c: '255,45,135' }];
// «Добавить в ужин»
const mealTo = (id) => { const m = MEALS.find((x) => x.id === id); return m ? m.a : 'дневник'; };
const MEAL_T = { b: 'Завтрак', l: 'Обед', d: 'Ужин', s: 'Перекусы', o: 'Другое' };
const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WDS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const ACT = [
  { v: 1.2, t: 'Почти без движения', s: 'Офис, мало ходьбы' },
  { v: 1.375, t: 'Немного активности', s: 'Прогулки, 1–3 тренировки в неделю' },
  { v: 1.55, t: 'Средняя активность', s: '3–5 тренировок в неделю' },
  { v: 1.725, t: 'Высокая активность', s: 'Спорт почти каждый день' }
];
const PACE = [
  { v: 0.25, t: 'Мягко', s: '≈ 0,25 кг в неделю' },
  { v: 0.5, t: 'Оптимально', s: '≈ 0,5 кг в неделю' },
  { v: 0.75, t: 'Быстрее', s: '≈ 0,75 кг в неделю' }
];
const GO = [{ v: 'today', t: 'Сегодня' }, { v: 'food', t: 'Еда' }, { v: 'weight', t: 'Вес' }];
const CREDITS = [
  ['Рассвет, пробежка', 'LEPTA STUDIO', 'https://www.pexels.com/photo/person-running-on-the-rocky-road-during-golden-hour-13937099/'],
  ['Боул', 'Rasul Yarichev', 'https://www.pexels.com/photo/a-bowl-with-a-healthy-salad-17597408/'],
  ['Бег по городу', 'RUN 4 FFWPU', 'https://www.pexels.com/photo/cheerful-young-guy-jogging-on-city-road-on-sunny-day-4491808/'],
  ['Аллея', 'Philip Ackermann', 'https://www.pexels.com/photo/person-running-near-street-between-tall-trees-878151/'],
  ['Кроссовки на тропе', 'Emrah Yazıcıoğlu', 'https://www.pexels.com/photo/a-person-doing-trail-running-12918252/'],
  ['Прогулка в парке', 'Omar Ramadan', 'https://www.pexels.com/photo/people-walking-in-the-park-10432232/'],
  ['Корзина с фруктами', 'Sarah Chai', 'https://www.pexels.com/photo/ripe-fruits-and-vegetables-placed-in-wicker-basket-7263013/'],
  ['База продуктов', 'Open Food Facts', 'https://world.openfoodfacts.org/']
];
const IC = {
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
  scan: 'M4 8V5.5A1.5 1.5 0 015.5 4H8M16 4h2.5A1.5 1.5 0 0120 5.5V8M20 16v2.5a1.5 1.5 0 01-1.5 1.5H16M8 20H5.5A1.5 1.5 0 014 18.5V16M8 9v6M11 9v6M14 9v6M17 9v6',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
  star: 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z'
};

/* =================== Данные: значения по умолчанию =================== */
// Сегодняшняя дата (объявлена как функция, чтобы была доступна ещё до остальных помощников)
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function defGoals() { return { kcal: 2200, kMin: 1900, kMax: 2300, pMin: 110, pMax: 130, fat: 70, carb: 270, stMin: 6000, stMax: 10000, water: 2000 }; }
const GOAL_KEYS = ['kcal', 'kMin', 'kMax', 'pMin', 'pMax', 'fat', 'carb', 'water', 'stMin', 'stMax'];
function defHabits() {
  return [
    { id: 'h1', t: 'Записать вес утром', auto: 'weight' },
    { id: 'h2', t: 'Порции один раз, не есть из упаковки', auto: '' },
    { id: 'h3', t: 'Белок в каждом приёме пищи', auto: '' },
    { id: 'h4', t: 'Шаги по цели', auto: 'steps' },
    { id: 'h5', t: 'Решить, что ем завтра', auto: '' }
  ];
}
function defNotes(fromV1) {
  const n = [
    { id: 'n1', title: 'Плохой день', text: '15 минут прогулки и не есть из упаковки. Это не ноль, день засчитан.' },
    { id: 'n2', title: 'Тянет в холодильник', text: '- Подожди 10 минут, выпей воды или чай\n- Если голод настоящий: порция на тарелку, сесть, есть\n- Бери то, что на виду: яблоко, огурец, творог' },
    { id: 'n3', title: 'Проверка через 3 недели', text: '- Падает 0,3–0,7 кг в неделю: не меняю\n- Не падает: минус 200 ккал или плюс 2–3 тысячи шагов\n- Падает быстрее 1 кг в неделю: добавляю еды' }
  ];
  if (fromV1) n.unshift({ id: 'n0', title: 'Мой план', text: '- Утром: вес, записать\n- 2200 ккал (не больше 2300, не меньше 1900)\n- Белок 110–130 г\n- Порцию накладываю один раз, из упаковки не ем\n- Шаги 6–10 тысяч\n- Вечером решить, что ем завтра\n- Доставка и сэндвичи 1–2 раза в неделю\n- Сладкое дома не держу' });
  return n;
}
function defRem() {
  return [
    { id: 'r1', on: true, time: '08:00', title: 'Вес', body: 'Встань на весы и запиши вес. Это 10 секунд.', go: 'weight' },
    { id: 'r2', on: true, time: '13:00', title: 'Прогулка', body: 'Время пройтись: 15–30 минут, и шаги в плюсе.', go: 'today' },
    { id: 'r3', on: true, time: '20:30', title: 'Запиши еду и реши, что ем завтра', body: 'Пара минут вечером, и завтра без сюрпризов.', go: 'food' }
  ];
}
function blank() {
  return {
    v: 2, onb: false, profile: {}, goals: defGoals(), habits: defHabits(), notes: defNotes(false), rem: defRem(),
    days: {}, weights: {}, waist: {}, food: {}, products: {}, favs: [], dishes: [],
    // sleep — сон по дню пробуждения; act — дни, когда что-то было записано в тот же день (для серии)
    sleep: {}, act: {},
    cfg: { theme: 'glass', themeV: 2, bgLive: false, bgV: 1, autoSince: todayKey(), actSince: todayKey(), notifOn: true, asked: false, health: { on: false, last: 0, skipW: {} }, wRange: 30, pRange: 7, streakRem: true, streakTime: '21:00', goalOv: {}, waterOff: false, pTab: 0, sleepGoal: 480, tipsOn: true }
  };
}

/* =================== Данные: проверка и перенос старого формата =================== */
function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function n0(v) { v = +v; return isFinite(v) && v > 0 ? v : 0; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function validTime(t) { return typeof t === 'string' && /^\d{2}:\d{2}$/.test(t); }

function normRef(r) {
  if (!isObj(r)) return null;
  return { per: (r.per === 100 || r.per === '100') ? 100 : 'x', k: n0(r.k), p: n0(r.p), f: n0(r.f), c: n0(r.c), ug: n0(r.ug), u: String(r.u || '') };
}
function normEntry(e) {
  const x = {
    id: String(e.id || uid()), n: String(e.n || ''), meal: MEAL_T[e.meal] ? e.meal : 'o',
    mode: e.mode === 'g' ? 'g' : 'x', q: n0(e.q) || 1, k: n0(e.k), p: n0(e.p), f: n0(e.f), c: n0(e.c), ref: normRef(e.ref)
  };
  if (!x.ref) x.ref = { per: 'x', k: x.k, p: x.p, f: x.f, c: x.c, ug: 0, u: '' };
  return x;
}
function normProduct(x) {
  if (!isObj(x) || !x.n) return null;
  const r = normRef(x);
  return Object.assign(r, { n: String(x.n), b: String(x.b || ''), code: String(x.code || ''), src: x.src === 'off' ? 'off' : 'my', img: /^https:\/\//.test(x.img || '') ? x.img : '' });
}

// Сон за ночь: m — минут сна, b/e — лёг/встал (ЧЧ:ММ), st — стадии в минутах (d глубокий, l лёгкий, r быстрый, s сон без стадий, w пробуждения)
const SLEEP_ST = ['d', 'l', 'r', 's', 'w'];
const isDay = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k);
function normSleepRec(x) {
  if (!isObj(x)) return null;
  const m = Math.round(n0(x.m));
  if (!m || m > 1440) return null;
  const o = { m: m, b: validTime(x.b) ? x.b : '', e: validTime(x.e) ? x.e : '' };
  if (isObj(x.st)) { const st = {}; SLEEP_ST.forEach((k) => { const v = Math.round(n0(x.st[k])); if (v) st[k] = v; }); if (Object.keys(st).length) o.st = st; }
  return o;
}

function normalize(p) {
  const s = blank();
  if (!isObj(p)) return s;
  const v1 = !(typeof p.v === 'number' && p.v >= 2);
  // Сон: своё (manual) значение поверх авто; hc — последнее авто-значение, чтобы к нему можно было вернуться
  if (isObj(p.sleep)) Object.keys(p.sleep).forEach((k) => {
    const x = p.sleep[k];
    if (!isDay(k) || !isObj(x)) return;
    const hc = normSleepRec(x.hc), man = x.src === 'manual' ? normSleepRec(x) : null;
    if (man) { man.src = 'manual'; if (hc) man.hc = hc; s.sleep[k] = man; }
    else if (hc) s.sleep[k] = Object.assign({ src: 'hc', hc: hc }, hc);
  });
  if (isObj(p.act)) Object.keys(p.act).forEach((k) => { if (isDay(k) && p.act[k]) s.act[k] = 1; });
  ['weights', 'waist'].forEach((k) => { if (isObj(p[k])) Object.keys(p[k]).forEach((d) => { const v = n0(p[k][d]); if (v) s[k][d] = v; }); });
  if (isObj(p.days)) Object.keys(p.days).forEach((k) => {
    const d = p.days[k];
    if (!isObj(d)) return;
    const o = { h: {}, st: d.st != null ? String(d.st) : '', src: d.src === 'hc' || d.src === 'manual' ? d.src : '', w: n0(d.w), note: String(d.note || '') };
    // hc — последнее число из Samsung Health (хранится, даже если шаги поправлены вручную, чтобы можно было вернуть)
    if (d.hc != null && isFinite(+d.hc) && +d.hc >= 0) o.hc = Math.round(+d.hc);
    if (isObj(d.h)) Object.keys(d.h).forEach((id) => { if (d.h[id]) o.h[id] = 1; });
    if (Array.isArray(d.c)) d.c.forEach((x, i) => { if (x) o.h['h' + (i + 1)] = 1; });
    s.days[k] = o;
  });
  if (isObj(p.food)) Object.keys(p.food).forEach((k) => { if (Array.isArray(p.food[k])) s.food[k] = p.food[k].filter(isObj).map(normEntry); });
  if (isObj(p.products)) Object.keys(p.products).forEach((id) => { const x = normProduct(p.products[id]); if (x) { x.id = id; s.products[id] = x; } });
  if (Array.isArray(p.dishes)) s.dishes = p.dishes.filter((d) => isObj(d) && d.n && Array.isArray(d.items)).map((d) => ({
    id: String(d.id || uid()), n: String(d.n), items: d.items.filter(isObj).map(normEntry).map((e) => { delete e.id; return e; }) })).filter((d) => d.items.length);
  if (Array.isArray(p.favs)) s.favs = p.favs.filter((x) => isObj(x) && x.n && isObj(x.ref)).map((x) => ({
    key: favKey(x.n, x.b), n: String(x.n), b: String(x.b || ''), img: /^https:\/\//.test(x.img || '') ? x.img : '', ref: normRef(x.ref), mode: x.mode === 'g' ? 'g' : 'x', q: n0(x.q) || 1 }));

  if (v1) {
    // Перенос из plan2.html / версии 1: цели и правила были «зашиты», переносим их как стартовые настройки
    s.onb = true;
    // в старой версии план был «зашит» — сохраняем его как свои значения (каждое можно вернуть на авто)
    s.cfg.goalOv = Object.assign({}, defGoals());
    s.notes = defNotes(true);
    if (isObj(p.saved)) Object.keys(p.saved).forEach((n) => {
      const v = p.saved[n];
      if (!isObj(v)) return;
      const id = 'm' + hash(n);
      s.products[id] = { id: id, n: n, b: '', per: 'x', k: n0(v.k), p: n0(v.p), f: 0, c: 0, ug: 0, u: 'порция', code: '', src: 'my' };
    });
    if (isObj(p.cfg)) {
      if (p.cfg.theme === 'light') s.cfg.theme = 'light';
      const nt = p.cfg.notif;
      if (isObj(nt)) {
        s.cfg.notifOn = nt.on !== false; s.cfg.asked = !!nt.asked;
        if (Array.isArray(nt.t)) nt.t.forEach((t, i) => { if (s.rem[i] && validTime(t)) s.rem[i].time = t; });
      }
    }
    s.goals = goalsFor(s);
    return s;
  }
  s.onb = !!p.onb;
  if (isObj(p.profile)) {
    const pr = p.profile;
    s.profile = { name: String(pr.name || '').slice(0, 30), sex: pr.sex === 'f' ? 'f' : pr.sex === 'm' ? 'm' : '', age: n0(pr.age), h: n0(pr.h), gw: n0(pr.gw), start: n0(pr.start), act: n0(pr.act) || 1.375, pace: n0(pr.pace) || 0.5 };
  }
  if (isObj(p.goals)) Object.keys(s.goals).forEach((k) => { const x = +p.goals[k]; if (isFinite(x) && x >= 0) s.goals[k] = x; });
  if (Array.isArray(p.habits)) s.habits = p.habits.filter((h) => isObj(h) && h.id && h.t).map((h) => ({ id: String(h.id), t: String(h.t), auto: h.auto === 'weight' || h.auto === 'steps' ? h.auto : '' }));
  if (Array.isArray(p.notes)) s.notes = p.notes.filter(isObj).map((n) => ({ id: String(n.id || uid()), title: String(n.title || ''), text: String(n.text || '') }));
  if (Array.isArray(p.rem)) s.rem = p.rem.filter(isObj).map((r) => ({
    id: String(r.id || uid()), on: r.on !== false, time: validTime(r.time) ? r.time : '09:00',
    title: String(r.title || 'Напоминание'), body: String(r.body || ''), go: GO.some((g) => g.v === r.go) ? r.go : 'today'
  }));
  if (isObj(p.cfg)) {
    s.cfg.theme = ['dark', 'light', 'glass'].indexOf(p.cfg.theme) >= 0 ? p.cfg.theme : 'glass';
    // Версия 2.1: тема «Стекло» включается один раз для всех, дальше — как выберешь сам
    if (!p.cfg.themeV && s.cfg.theme === 'dark') s.cfg.theme = 'glass';
    s.cfg.themeV = 2;
    // движение фона нагружает видеокарту — по умолчанию выключено (включается в «Оформлении»)
    s.cfg.bgLive = p.cfg.bgV ? p.cfg.bgLive === true : false;
    s.cfg.bgV = 1;
    s.cfg.notifOn = p.cfg.notifOn !== false;
    s.cfg.asked = !!p.cfg.asked;
    if (isObj(p.cfg.health)) s.cfg.health = { on: !!p.cfg.health.on, last: n0(p.cfg.health.last), skipW: isObj(p.cfg.health.skipW) ? p.cfg.health.skipW : {} };
    s.cfg.autoSince = /^\d{4}-\d{2}-\d{2}$/.test(p.cfg.autoSince || '') ? p.cfg.autoSince : todayKey();
    // С этого дня серия считается по журналу act (записи задним числом не засчитываются); до него — по данным дня
    s.cfg.actSince = isDay(p.cfg.actSince || '') ? p.cfg.actSince : todayKey();
    if (+p.cfg.sleepGoal >= 300 && +p.cfg.sleepGoal <= 720) s.cfg.sleepGoal = +p.cfg.sleepGoal;
    s.cfg.tipsOn = p.cfg.tipsOn !== false;
    if ([30, 90, 0].indexOf(+p.cfg.wRange) >= 0) s.cfg.wRange = +p.cfg.wRange;
    if ([7, 30].indexOf(+p.cfg.pRange) >= 0) s.cfg.pRange = +p.cfg.pRange;
    s.cfg.streakRem = p.cfg.streakRem !== false;
    s.cfg.waterOff = !!p.cfg.waterOff;
    // Цели: авто по профилю + свои значения поверх (goalOv). Старый режим «всё авто / всё своё» переносится:
    // «Свои» — все цели становятся своими значениями (их можно по одной вернуть на авто).
    const ov = {};
    if (isObj(p.cfg.goalOv)) GOAL_KEYS.forEach((k) => { const x = p.cfg.goalOv[k]; if (x != null && isFinite(+x) && +x >= 0) ov[k] = +x; });
    else if (p.cfg.goalMode === 'auto') { const d = defGoals(); ['stMin', 'stMax'].forEach((k) => { if (s.goals[k] !== d[k]) ov[k] = s.goals[k]; }); }
    else GOAL_KEYS.forEach((k) => { if (k !== 'water' || s.goals.water) ov[k] = s.goals[k]; });
    s.cfg.goalOv = ov;
    if ([0, 1, 2, 3].indexOf(+p.cfg.pTab) >= 0) s.cfg.pTab = +p.cfg.pTab;
    if (validTime(p.cfg.streakTime)) s.cfg.streakTime = p.cfg.streakTime;
    if (typeof p.cfg.updSkip === 'string') s.cfg.updSkip = p.cfg.updSkip.slice(0, 20); // «напомнить позже» для этой версии
  } else {
    const ov = {}; GOAL_KEYS.forEach((k) => { ov[k] = s.goals[k]; }); s.cfg.goalOv = ov;
  }
  s.goals = goalsFor(s);
  return s;
}

/* =================== Хранение =================== */
let S = blank();
// Сохранение: localStorage — сразу, надёжное хранилище Android — с короткой задержкой (не на каждое нажатие),
// и обязательно сразу при уходе приложения в фон. Отметка времени ts решает, какая копия свежее.
let saveQ = Promise.resolve(), saveTmr = null, pendingRaw = null;
function save() {
  applyAutoGoals(); // авто-цели всегда соответствуют профилю и последнему весу
  markAct(); // отметить сегодняшний день для серии (только сегодняшний — прошлые не меняются)
  S.ts = Date.now();
  const raw = JSON.stringify(S);
  try { localStorage.setItem(KEY, raw); } catch (e) {}
  pendingRaw = raw;
  clearTimeout(saveTmr);
  saveTmr = setTimeout(flushSave, 500);
  if (typeof streakCheck === 'function') streakCheck();
}
function flushSave() {
  clearTimeout(saveTmr);
  if (!pendingRaw || !P.Preferences) { pendingRaw = null; return saveQ; }
  const raw = pendingRaw; pendingRaw = null;
  saveQ = saveQ.then(() => P.Preferences.set({ key: KEY, value: raw })).catch(() => {});
  return saveQ;
}
function readLocal() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function loadNative() {
  if (!P.Preferences) return Promise.resolve(null);
  return P.Preferences.get({ key: KEY }).then((r) => r && r.value).catch(() => null);
}

/* =================== Мелочи =================== */
const $ = (i) => document.getElementById(i);
const pad = (n) => String(n).padStart(2, '0');
const dk = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = (k) => { const a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
const tk = () => dk(new Date());
const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dk(d); };
const fmtD = (k) => { const d = parse(k); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1); };
const fmtLong = (k) => { const d = parse(k); return d.getDate() + ' ' + MON[d.getMonth()]; };
const sorted = (o) => Object.keys(o).sort();
const clamp = (v) => Math.max(0, Math.min(1, v));
const num = (v) => parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/\s/g, ''));
const r1 = (v) => Math.round(v * 10) / 10;
const fmt1 = (v) => v.toFixed(1);
const fmtN = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fmtG = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
function plural(n, a, b, c) { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; }
function kTh(v) { return v >= 1000 ? fmtG(v / 1000) + ' тыс.' : String(v); }
// «6–10 тыс.» вместо «6 тыс.–10 тыс.»
function stRange(g) {
  if (!g.stMin) return '';
  if (!(g.stMax > g.stMin)) return kTh(g.stMin);
  return g.stMin >= 1000 ? fmtG(g.stMin / 1000) + '–' + fmtG(g.stMax / 1000) + ' тыс.' : g.stMin + '–' + g.stMax;
}
function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е'); }

/* Конструктор элементов: h('div', {class:'x', onclick: f}, детей...) */
function h(tag, a) {
  const e = document.createElement(tag);
  if (a) for (const k in a) {
    const v = a[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'value') e.value = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (let i = 2; i < arguments.length; i++) append(e, arguments[i]);
  return e;
}
function append(e, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) c.forEach((x) => append(e, x));
  else e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
}
function icon(d) { const w = document.createElement('span'); w.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; return w.firstChild; }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function openExternal(url) { if (NATIVE) location.href = url; else window.open(url, '_blank', 'noopener'); }

/* День и записи */
function day(k) { if (!S.days[k]) S.days[k] = { h: {}, st: '', src: '', w: 0 }; return S.days[k]; }
function foods(k) { return S.food[k] || (S.food[k] = []); }
function totals(k) { const t = { k: 0, p: 0, f: 0, c: 0 }; (S.food[k] || []).forEach((e) => { t.k += e.k; t.p += e.p; t.f += e.f; t.c += e.c; }); return t; }
function lastWeight() { const ks = sorted(S.weights); return ks.length ? S.weights[ks[ks.length - 1]] : null; }
function firstWeight() { const ks = sorted(S.weights); return ks.length ? S.weights[ks[0]] : null; }
function steps(k) { const d = S.days[k]; return d ? (+d.st || 0) : 0; }
// Привычка выполнена? Автоматические («вес записан», «шаги по цели») считаются из данных заново,
// поэтому снимаются сами, если вес удалили или шаги исправили. Старые ручные отметки (до autoSince) сохраняются.
function autoCond(x, k) {
  if (x.auto === 'weight') return !!S.weights[k];
  if (x.auto === 'steps') return !!S.goals.stMin && steps(k) >= S.goals.stMin;
  return false;
}
function isDone(x, k) {
  const d = S.days[k], flag = !!(d && d.h[x.id]);
  if (!x.auto) return flag;
  return autoCond(x, k) || (flag && k < (S.cfg.autoSince || '0000'));
}
function doneCount(k) { return S.habits.filter((x) => isDone(x, k)).length; }
function needCount() { return Math.max(1, Math.ceil(S.habits.length * 0.8)); }
// Автоматические привычки: вес записан, шаги по цели
function applyAuto() { return false; } // авто-привычки теперь вычисляются в isDone()

/* =================== Отклик =================== */
function buzz(kind) {
  try {
    if (P.Haptics) {
      if (kind === 'ok') P.Haptics.notification({ type: 'SUCCESS' });
      else P.Haptics.impact({ style: kind === 'm' ? 'MEDIUM' : 'LIGHT' });
    } else if (navigator.vibrate) navigator.vibrate(kind === 'ok' ? [12, 50, 12] : 8);
  } catch (e) {}
}
function countTo(el, to, dec) {
  dec = dec || 0;
  const from = typeof el._v === 'number' ? el._v : 0;
  el._v = to;
  if (el._raf) cancelAnimationFrame(el._raf);
  const show = (v) => { el.textContent = dec ? v.toFixed(dec) : fmtN(v); };
  if (reduced || from === to || document.hidden) { show(to); return; }
  const t0 = performance.now(), dur = 750;
  (function f(t) {
    let k = Math.max(0, Math.min(1, (t - t0) / dur)); // время кадра может быть чуть раньше t0
    k = 1 - Math.pow(1 - k, 3);
    show(from + (to - from) * k);
    if (k < 1) el._raf = requestAnimationFrame(f);
  })(t0);
}
let toastTimer;
function toast(text, undo) {
  $('toastT').textContent = text;
  const b = $('toastB');
  b.classList.toggle('hide', !undo);
  b.onclick = () => { if (undo) undo(); hideToast(); buzz('l'); };
  $('toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, undo ? 4500 : 2600);
}
function hideToast() { $('toast').classList.remove('on'); }

function celebrate() {
  buzz('ok');
  toast('Все привычки дня выполнены! 🎉');
  if (reduced) return;
  const cv = $('fx'), ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cv.classList.remove('hide');
  const cols = ['#FFB23F', '#FF4F5E', '#FF2D87', '#C9F53B', '#2EE6D6', '#7B5CFF', '#FFFFFF'];
  const parts = [];
  for (let i = 0; i < 130; i++) {
    const left = i % 2 === 0, a = ((left ? -60 : -120) + (Math.random() * 40 - 20)) * Math.PI / 180, sp = 9 + Math.random() * 9;
    parts.push({ x: left ? -10 : W + 10, y: H * 0.72, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15, c: cols[i % cols.length], round: Math.random() < 0.3 });
  }
  const t0 = performance.now(), LIFE = 1900;
  let last = t0;
  (function f(t) {
    const dt = Math.min(2, (t - last) / 16.7); last = t;
    const age = t - t0, fade = age > LIFE - 500 ? Math.max(0, (LIFE - age) / 500) : 1;
    ctx.clearRect(0, 0, W, H); ctx.globalAlpha = fade;
    parts.forEach((p) => {
      p.vy += 0.32 * dt; p.vx *= Math.pow(0.985, dt); p.vy *= Math.pow(0.985, dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.283); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1);
      ctx.restore();
    });
    if (age < LIFE) requestAnimationFrame(f); else { ctx.clearRect(0, 0, W, H); cv.classList.add('hide'); }
  })(t0);
}
// Вызывать вокруг действий, которые могут закрыть все привычки дня
function watchPerfect(k, fn) {
  const before = doneCount(k);
  fn();
  const n = S.habits.length;
  if (k === tk() && n && before < n && doneCount(k) === n) celebrate();
}

/* =================== Выбранная дата =================== */
let D = tk();
function setDate(k) { if (k > tk()) k = tk(); D = k; renderAll(); }
function dateTitle(k) {
  const t = tk();
  if (k === t) return 'Сегодня';
  if (k === shift(t, -1)) return 'Вчера';
  const w = WD[parse(k).getDay()];
  return w[0].toUpperCase() + w.slice(1);
}
function renderDateNav() {
  document.querySelectorAll('[data-datenav]').forEach((el) => {
    el.innerHTML = '';
    el.appendChild(h('div', { class: 'dn' },
      h('button', { 'aria-label': 'Предыдущий день', onclick: () => { buzz('l'); setDate(shift(D, -1)); } }, icon(IC.left)),
      h('button', { class: 'dl', 'aria-label': 'Открыть календарь', onclick: () => { buzz('l'); Sheet.open(viewCalendar()); } }, dateTitle(D), h('small', { text: fmtLong(D) + ' ▾' })),
      h('button', { 'aria-label': 'Следующий день', disabled: D >= tk(), onclick: () => { buzz('l'); setDate(shift(D, 1)); } }, icon(IC.right))
    ));
    if (D !== tk()) el.appendChild(h('button', { class: 'dn-today', onclick: () => { buzz('l'); setDate(tk()); } }, '↩ Сегодня'));
    else if (el.closest('#s0, #s1')) {
      // Серия — всегда на виду, слева от даты (как счётчик огня в Duolingo). Нажатие — подробности.
      const s = actStreak();
      el.insertBefore(h('button', { class: 'dn-streak' + (s.today ? '' : ' off') + (streakBump ? ' bump' : ''), 'aria-label': 'Серия: ' + s.n + ' ' + dniWord(s.n) + ' подряд', onclick: () => { buzz('l'); Sheet.open(viewStreak()); } },
        h('span', { class: 'fl', text: '🔥' }), h('b', { text: String(s.n) })), el.firstChild);
    }
  });
  streakBump = false;
}
let streakBump = false;

/* =================== Экран «Сегодня» =================== */
function greeting() {
  const hr = new Date().getHours();
  return hr < 5 ? 'Доброй ночи' : hr < 12 ? 'Доброе утро' : hr < 18 ? 'Добрый день' : 'Добрый вечер';
}
function macroCells(t) {
  const g = S.goals;
  const cell = (lbl, val, goal, cls, txt) => h('div', { class: 'macro' },
    h('span', { class: 'label', text: lbl }), h('b', { text: Math.round(val) + ' г' }), h('small', { text: txt }),
    h('div', { class: 'mini ' + cls }, h('i', { style: 'width:' + (goal ? clamp(val / goal) * 100 : 0) + '%' })));
  return [
    cell('Белки', t.p, g.pMin, 'pr', g.pMin === g.pMax ? 'цель ' + g.pMin : g.pMin + '–' + g.pMax),
    cell('Жиры', t.f, g.fat, 'fa', 'цель ' + g.fat),
    cell('Углеводы', t.c, g.carb, 'ca', 'цель ' + g.carb)
  ];
}
function renderToday() {
  const g = S.goals, t = totals(D), d = day(D), today = D === tk();
  const now = new Date();
  $('hdate').textContent = today ? WD[now.getDay()] + ', ' + fmtLong(D) : fmtLong(D) + ', ' + WD[parse(D).getDay()];
  $('hgreet').textContent = today ? greeting() + (S.profile.name ? ', ' + S.profile.name : '') : dateTitle(D);
  $('hsub').textContent = 'Цель: ' + fmtN(g.kcal) + ' ккал' + (g.stMin ? ' · ' + stRange(g) + ' шагов' : '');

  const left = g.kcal - t.k;
  countTo($('rl'), Math.abs(Math.round(left)));
  $('rlLbl').textContent = left >= 0 ? 'ккал осталось' : 'ккал сверх цели';
  const ring = $('ring');
  ring.style.strokeDashoffset = (C * (1 - clamp(t.k / (g.kcal || 1)))).toFixed(1);
  ring.setAttribute('opacity', t.k > 0 ? '1' : '0');
  ring.setAttribute('stroke', g.kMax && t.k > g.kMax ? 'url(#gWarn)' : 'url(#gRing)');
  countTo($('eat'), Math.round(t.k));
  $('eatOf').textContent = 'из ' + fmtN(g.kcal) + ' ккал съедено';
  const mc = $('macros'); mc.innerHTML = ''; append(mc, macroCells(t));
  $('kmsg').innerHTML = g.kMax && t.k > g.kMax ? '<div class="msg w">Выше ' + fmtN(g.kMax) + ' ккал. Не страшно, завтра просто по плану.</div>' : '';

  const w = S.weights[D];
  $('qWs').textContent = w ? (today ? 'Сегодня ' : '') + fmt1(w) + ' кг' : 'Записать';
  const nf = (S.food[D] || []).length;
  $('qFs').textContent = nf ? nf + ' ' + plural(nf, 'запись', 'записи', 'записей') + ' · ' + fmtN(t.k) + ' ккал' : 'Добавить';

  renderStreakPill();
  renderUpdate();
  renderGoalsDay();
  renderSteps();
  renderSleep();
  renderWater();
  renderHabits();
  renderTodayNotes();
}

/* «Цели дня»: цифры, которые считаются сами (в отличие от привычек — их отмечаешь ты).
   Калории засчитываются, когда попадают в коридор нормы. Нажатие ведёт туда, где это меняется. */
function renderGoalsDay() {
  const c = $('goalsDay'); if (!c) return;
  const g = S.goals, t = totals(D), st = steps(D), w = day(D).w || 0, items = [];
  items.push({ e: '🔥', n: 'Калории', v: fmtN(t.k), of: fmtN(g.kMin) + '–' + fmtN(g.kMax), p: t.k / (g.kcal || 1), done: t.k >= g.kMin && t.k <= g.kMax, over: !!g.kMax && t.k > g.kMax, go: () => go(1) });
  items.push({ e: '🥩', n: 'Белок', v: Math.round(t.p) + ' г', of: 'от ' + g.pMin, p: t.p / (g.pMin || 1), done: t.p >= g.pMin, go: () => go(1) });
  if (g.stMin) items.push({ e: '👟', n: 'Шаги', v: fmtN(st), of: fmtN(g.stMin), p: st / g.stMin, done: st >= g.stMin, go: () => Sheet.open(viewSteps()) });
  if (g.water) items.push({ e: '💧', n: 'Вода', v: fmtG(w / 1000) + ' л', of: fmtG(g.water / 1000) + ' л', p: w / g.water, done: w >= g.water, go: () => $('waterCard').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }) });
  const done = items.filter((x) => x.done).length;
  c.innerHTML = '';
  append(c, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Цели дня' }), h('span', { class: 'pill' + (done === items.length ? ' all' : ''), text: done + ' из ' + items.length })),
    h('div', { class: 'gday' }, items.map((x) => h('button', { class: 'gd' + (x.done ? ' done' : '') + (x.over ? ' over' : ''), onclick: () => { buzz('l'); x.go(); } },
      h('span', { class: 'gd-top' }, h('span', { class: 'gd-e', text: x.e }), h('b', { text: x.n }), h('i', { class: 'gd-ok', text: x.done ? '✓' : x.over ? '!' : '' })),
      h('span', { class: 'gd-v' }, x.v, h('small', { text: ' / ' + x.of })),
      h('span', { class: 'gd-bar' }, h('i', { style: 'width:' + clamp(x.p) * 100 + '%' })))))
  ]);
}

/* Заметка дня на главной (сохраняется сама). Свои заметки, не привязанные к дню, — в «Мои заметки» (viewNotes) */
let dnote = null;
function renderTodayNotes() {
  const card = $('notesToday');
  if (!dnote) {
    const ta = h('textarea', { class: 'in dnote', placeholder: '' });
    const mark = h('div', { class: 'saved-mark' });
    let t;
    // день запоминаем в момент ввода: если переключить дату, пока таймер не сработал, текст не уедет в другой день
    ta.addEventListener('input', () => {
      day(dnote.day).note = ta.value; mark.textContent = '…';
      clearTimeout(t); t = setTimeout(() => { save(); mark.textContent = 'Сохранено'; }, 400);
    });
    ta.addEventListener('blur', () => { clearTimeout(t); save(); });
    const title = h('h2', { text: 'Заметка дня' });
    const open = h('button', { class: 'notes-open', onclick: () => { buzz('l'); Sheet.open(viewNotes()); } });
    append(card, [h('div', { class: 'card-head' }, title), ta, mark, open]);
    dnote = { ta: ta, mark: mark, title: title, open: open, day: null };
  }
  const d = day(D);
  if (document.activeElement !== dnote.ta || dnote.day !== D) { dnote.ta.value = d.note || ''; dnote.mark.textContent = ''; }
  dnote.day = D;
  dnote.title.textContent = D === tk() ? 'Заметка дня' : 'Заметка за ' + fmtLong(D);
  dnote.ta.placeholder = 'Самочувствие, мысли, что угодно — сохранится само…';
  const n = S.notes.length;
  dnote.open.innerHTML = '';
  append(dnote.open, [h('span', { class: 'mic' }, icon(MI.notes)),
    h('span', { class: 't' }, 'Мои заметки', h('small', { text: n ? n + ' ' + plural(n, 'заметка', 'заметки', 'заметок') + ' и заметки по дням' : 'Всё, что не привязано к дню' })),
    h('span', { class: 'chev' }, icon(IC.right))]);
}

/* =================== Сон =================== */
function sleepOf(k) { const x = S.sleep[k]; return x && x.m ? x : null; }
function fmtDur(m) { m = Math.round(m); const hh = Math.floor(m / 60), mm = m % 60; return hh ? hh + ' ч' + (mm ? ' ' + mm + ' мин' : '') : mm + ' мин'; }
const toMin = (t) => { const a = t.split(':'); return +a[0] * 60 + +a[1]; };
const SLEEP_NAMES = { d: 'Глубокий', l: 'Лёгкий', r: 'Быстрый (REM)', s: 'Сон', w: 'Пробуждения' };
function sleepStages(st) {
  const tot = SLEEP_ST.reduce((a, k) => a + (st[k] || 0), 0);
  if (!tot) return null;
  return h('div', { class: 'sl-stages' },
    h('div', { class: 'sl-sbar' }, SLEEP_ST.filter((k) => st[k]).map((k) => h('i', { class: 'ss-' + k, style: 'flex:' + st[k] }))),
    h('div', { class: 'sl-sleg' }, SLEEP_ST.filter((k) => st[k]).map((k) => h('span', null, h('i', { class: 'ss-' + k }), SLEEP_NAMES[k] + ' ' + fmtDur(st[k])))));
}
function renderSleep() {
  const c = $('sleepCard'); if (!c) return;
  const x = sleepOf(D), goal = S.cfg.sleepGoal || 480, hcOn = S.cfg.health.on && !!P.Health;
  c.innerHTML = '';
  c.onclick = () => { buzz('l'); Sheet.open(viewSleep(D)); };
  const night = D === tk() ? 'Прошлая ночь' : 'Ночь на ' + fmtLong(D);
  c.appendChild(h('div', { class: 'card-head' },
    h('h2', { text: 'Сон' }),
    x ? h('span', { class: 'sbadge' + (x.src === 'manual' ? ' man' : ''), text: x.src === 'manual' ? 'вручную' : 'авто' }) : null,
    h('span', { class: 'sl-edit', text: x ? '✎ изменить' : '+ записать' })));
  if (x) {
    const hh = Math.floor(x.m / 60), mm = x.m % 60, ok = x.m >= goal;
    append(c, [
      h('div', { class: 'sl-row' }, h('b', null, String(hh), h('small', { text: ' ч' }), mm ? ' ' + mm : '', mm ? h('small', { text: ' мин' }) : null), h('span', { text: '/ ' + fmtDur(goal) })),
      h('div', { class: 'sl-bar' }, h('i', { class: ok ? 'ok' : '', style: 'width:' + clamp(x.m / goal) * 100 + '%' })),
      h('div', { class: 'sl-status' }, night + (x.b && x.e ? ' · ' + x.b + ' → ' + x.e : '') + ' · ' + (ok ? '✓ норма' : 'на ' + fmtDur(goal - x.m) + ' меньше нормы')),
      x.st ? sleepStages(x.st) : null
    ]);
  } else {
    c.appendChild(h('div', { class: 'sl-status', style: 'margin-top:2px' }, night + ': данных нет. Нажми, чтобы записать, во сколько лёг и встал.'));
    if (!hcOn) c.appendChild(h('button', { class: 'link-btn sl-link', onclick: (e) => { e.stopPropagation(); Sheet.open(viewHealth()); } }, 'Подтягивать сон из Samsung Health →'));
    else if (hcState.sleepOk === false) c.appendChild(h('button', { class: 'link-btn sl-link', onclick: hcAllowSleep }, 'Разрешить доступ ко сну →'));
  }
  // 7 ночей — только если за неделю есть хоть одна запись
  const days = []; for (let i = 6; i >= 0; i--) days.push(shift(D, -i));
  const vals = days.map((k) => { const s = sleepOf(k); return s ? s.m : 0; });
  if (vals.some((v) => v > 0)) {
    const mx = Math.max(goal * 1.15, ...vals);
    const wk = h('div', { class: 'sweek' });
    days.forEach((k, i) => wk.appendChild(h('div', { class: 'wb' + (vals[i] >= goal ? ' ok' : '') + (k === D ? ' cur' : ''), onclick: (e) => { e.stopPropagation(); setDate(k); } },
      h('i', { style: 'height:' + Math.max(4, vals[i] / mx * 52) + 'px' }), h('span', { text: WDS[parse(k).getDay()] }))));
    wk.appendChild(h('div', { class: 'gl', style: 'bottom:' + (17 + 6 + goal / mx * 52) + 'px' }));
    c.appendChild(wk);
  }
}
/// Барабан выбора (как в будильнике): крутится пальцем, встаёт точно на строку, по кругу без конца.
// Значения повторены R раз; когда прокрутка остановилась далеко от середины, тихо переносим в среднюю копию.
function wheel(values, cur, fmt, onChange) {
  const IH = 44, n = values.length, R = 5;
  const col = h('div', { class: 'wheel' }), list = h('div', { class: 'wh-list' });
  for (let r = 0; r < R; r++) values.forEach((v) => list.appendChild(h('div', { class: 'wh-it', text: fmt(v) })));
  col.appendChild(list);
  let idx = 2 * n + Math.max(0, values.indexOf(cur)), onEl = null, rt;
  const mark = () => { if (onEl) onEl.classList.remove('on'); onEl = list.children[idx]; if (onEl) onEl.classList.add('on'); };
  col.addEventListener('scroll', () => {
    const i = Math.max(0, Math.min(n * R - 1, Math.round(col.scrollTop / IH)));
    if (i !== idx) { const was = idx % n; idx = i; mark(); if (i % n !== was) { buzz('l'); onChange(values[i % n]); } }
    clearTimeout(rt);
    rt = setTimeout(() => { if (idx < n || idx >= (R - 1) * n) { idx = 2 * n + idx % n; col.scrollTop = idx * IH; mark(); } }, 180);
  }, { passive: true });
  // нажатие на строку — прокрутить к ней
  list.addEventListener('click', (e) => { const it = e.target.closest('.wh-it'); if (it) col.scrollTo({ top: [].indexOf.call(list.children, it) * IH, behavior: reduced ? 'auto' : 'smooth' }); });
  requestAnimationFrame(() => { col.scrollTop = idx * IH; mark(); });
  return col;
}
const fmtHM = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
// Время «ЧЧ:ММ» двумя барабанами: часы и минуты (шаг 5). onChange получает строку «ЧЧ:ММ»
function timeWheels(t, onChange) {
  const m0 = validTime(t) ? toMin(t) : 540;
  const st = { h: Math.floor(m0 / 60) % 24, m: Math.round(m0 % 60 / 5) * 5 };
  if (st.m === 60) { st.m = 0; st.h = (st.h + 1) % 24; }
  const fire = () => onChange(fmtHM(st.h * 60 + st.m));
  fire();
  return h('div', { class: 'wheels' },
    wheel(Array.from({ length: 24 }, (_, i) => i), st.h, pad, (v) => { st.h = v; fire(); }),
    h('span', { class: 'wh-sep', text: ':' }),
    wheel(Array.from({ length: 12 }, (_, i) => i * 5), st.m, pad, (v) => { st.m = v; fire(); }));
}
// Кнопка со временем вместо системного поля: по нажатию — шторка с барабанами поверх текущей
function timeBtn(t, title, onSave) {
  return h('button', { class: 'time', text: t, onclick: () => { buzz('l'); Sheet.go(viewTime(title, t, onSave)); } });
}
function viewTime(title, t, onSave) {
  const st = { t: t };
  return {
    render() {
      return h('div', null, sheetHead(title),
        timeWheels(st.t, (v) => { st.t = v; }),
        h('button', { class: 'btn full', style: 'margin-top:16px', onclick: () => { onSave(st.t); buzz('m'); closeOrPop(); } }, 'Готово'));
    }
  };
}
// Циферблат сна на 24 часа: 0 вверху, 6 справа, 12 внизу, 18 слева. Дуга — от «лёг» до «встал».
// Тянешь луну — время отбоя, солнце — подъёма, саму дугу — сдвигаются оба (длительность та же). Шаг 5 минут.
// tm = { b, e } — минуты от полуночи, меняются на месте; onCommit() — когда отпустил палец после изменения
function sleepDial(tm, onCommit) {
  const NS = 'http://www.w3.org/2000/svg', C0 = 150, R = 118, DAY = 1440;
  const el = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const pt = (m, r) => { const t = m / DAY * 2 * Math.PI; return [C0 + r * Math.sin(t), C0 - r * Math.cos(t)]; };
  const fx = (v) => v.toFixed(1);
  const svg = el('svg', { viewBox: '0 0 300 300', class: 'sd-svg' });
  svg.appendChild(el('circle', { cx: C0, cy: C0, r: R, class: 'sd-track' }));
  // деления: каждые 15 минут, у часа — длиннее; подписи 0, 6, 12, 18
  for (let i = 0; i < 96; i++) {
    const m = i * 15, hr = i % 4 === 0, a = pt(m, 94), b = pt(m, hr ? 86 : 90);
    svg.appendChild(el('line', { x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), class: 'sd-tick' + (hr ? ' h' : '') }));
  }
  [0, 6, 12, 18].forEach((hh) => { const p = pt(hh * 60, 72); const t = el('text', { x: fx(p[0]), y: fx(p[1] + 5), class: 'sd-lab', 'text-anchor': 'middle' }); t.textContent = hh; svg.appendChild(t); });
  const arc = el('path', { class: 'sd-arc' }), dots = el('path', { class: 'sd-dots' });
  svg.appendChild(arc); svg.appendChild(dots);
  const knob = (cls, d) => { const g = el('g', { class: 'sd-knob ' + cls }); g.appendChild(el('circle', { r: 17 })); g.appendChild(el('path', { d: d, class: 'sd-ic' })); svg.appendChild(g); return g; };
  const kb = knob('b', 'M2.5-7.5a7.5 7.5 0 1 0 5 12.8A6.2 6.2 0 0 1 2.5-7.5z');
  const ke = knob('e', 'M0-3.6a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 1 0 0-7.2zM0-9v2.4M0 6.6V9M-9 0h2.4M6.6 0H9M-6.4-6.4l1.7 1.7M4.7 4.7l1.7 1.7M-6.4 6.4l1.7-1.7M4.7-4.7l1.7-1.7');
  const hm = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const tb = h('b'), te = h('b'), td = h('small');
  const center = h('div', { class: 'sd-c' },
    h('div', { class: 'sd-t' }, h('span', { class: 'sd-i', text: '🌙' }), tb),
    h('div', { class: 'sd-t' }, h('span', { class: 'sd-i', text: '☀️' }), te), td);
  function draw() {
    const d = (tm.e - tm.b + DAY) % DAY, a = pt(tm.b, R), b = pt(tm.e, R);
    const path = d ? 'M' + fx(a[0]) + ' ' + fx(a[1]) + 'A' + R + ' ' + R + ' 0 ' + (d > DAY / 2 ? 1 : 0) + ' 1 ' + fx(b[0]) + ' ' + fx(b[1]) : '';
    arc.setAttribute('d', path); dots.setAttribute('d', path);
    kb.setAttribute('transform', 'translate(' + fx(a[0]) + ' ' + fx(a[1]) + ')');
    ke.setAttribute('transform', 'translate(' + fx(b[0]) + ' ' + fx(b[1]) + ')');
    tb.textContent = hm(tm.b); te.textContent = hm(tm.e);
    td.textContent = d ? fmtDur(d) : 'выбери время';
  }
  // Минуты по точке касания: угол от центра, по часовой от верха
  const minAt = (e) => {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300 - C0, y = (e.clientY - r.top) / r.height * 300 - C0;
    let a = Math.atan2(x, -y); if (a < 0) a += 2 * Math.PI;
    return a / (2 * Math.PI) * DAY;
  };
  const snap = (m) => ((Math.round(m / 5) * 5) % DAY + DAY) % DAY;
  const gap = (a, b) => { const d = Math.abs(a - b) % DAY; return Math.min(d, DAY - d); };
  let drag = null, moved = false;
  const set = (k, v) => {
    if (tm[k] === v) return false;
    if (Math.floor(v / 15) !== Math.floor(tm[k] / 15)) buzz('l'); // лёгкий щелчок каждые 15 минут
    tm[k] = v; return true;
  };
  function move(e) {
    if (!drag) return;
    const m = minAt(e);
    let ch;
    if (drag.k === 'both') { const dlt = m - drag.m0; ch = set('b', snap(drag.b0 + dlt)) | set('e', snap(drag.e0 + dlt)); }
    else ch = set(drag.k, snap(m));
    if (ch) { draw(); moved = true; }
  }
  svg.addEventListener('pointerdown', (e) => {
    const m = minAt(e), inArc = (m - tm.b + DAY) % DAY <= (tm.e - tm.b + DAY) % DAY;
    const db = gap(m, tm.b), de = gap(m, tm.e);
    if (Math.min(db, de) <= 75) drag = { k: db <= de ? 'b' : 'e' };
    else if (inArc) drag = { k: 'both', m0: m, b0: tm.b, e0: tm.e };
    else drag = { k: db <= de ? 'b' : 'e' }; // нажатие по пустому кругу — ближайший конец прыгает сюда
    try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    svg.classList.add('drag');
    if (drag.k !== 'both') move(e);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', move);
  const end = () => { const was = drag && moved; drag = null; moved = false; svg.classList.remove('drag'); if (was && onCommit) onCommit(); };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  draw();
  return h('div', { class: 'sdial' }, svg, center);
}
// Шторка сна: время «лёг / встал» на циферблате — сохраняется само, когда отпускаешь палец; вернуть авто
function viewSleep(k) {
  return {
    render() {
      const hcOn = S.cfg.health.on && !!P.Health, x0 = S.sleep[k];
      const r5 = (t) => (Math.round(toMin(t) / 5) * 5) % 1440;
      const tm = { b: r5((x0 && x0.b) || '23:00'), e: r5((x0 && x0.e) || '07:00') };
      const dur = () => (tm.e - tm.b + 1440) % 1440;
      const mark = h('div', { class: 'saved-mark st-saved', text: x0 ? 'Сохраняется само' : 'Передвинь время — сохранится само' });
      const box = h('div'), del = h('div');
      // Подсказка «авто / твоё», «вернуть авто» и стадии — перерисовываются после каждого сохранения
      function drawInfo() {
        const x = S.sleep[k];
        box.innerHTML = ''; del.innerHTML = '';
        if (x && x.src === 'hc') box.appendChild(h('p', { class: 'mut', style: 'margin:0 0 6px;font-size:13px', text: 'Сейчас данные авто (Samsung Health). Если передвинешь время, будет твоё — вернуть авто можно здесь же.' }));
        if (x && x.src === 'manual' && x.hc) box.appendChild(h('div', { class: 'msg', style: 'margin:0 0 10px' }, 'Сейчас твоё время, авто — ' + fmtDur(x.hc.m) + (x.hc.b ? ' (' + x.hc.b + ' → ' + x.hc.e + ')' : '') + '.',
          h('button', { class: 'btn sec full', style: 'margin-top:10px;height:46px', onclick: () => {
            S.sleep[k] = Object.assign({ src: 'hc', hc: x.hc }, x.hc); save(); renderAll(); buzz('m'); Sheet.close(); toast('Сон снова авто: ' + fmtDur(x.hc.m));
          } }, '↺ Вернуть авто')));
        if (x && x.src === 'hc' && x.st) box.appendChild(sleepStages(x.st));
        if (x && x.src === 'manual' && !x.hc) del.appendChild(h('button', { class: 'btn danger-btn full', onclick: () => {
          const prev = S.sleep[k]; delete S.sleep[k]; save(); renderAll(); Sheet.close();
          toast('Запись сна удалена', () => { S.sleep[k] = prev; save(); renderAll(); });
        } }, 'Удалить запись'));
      }
      const commit = () => {
        const m = dur(), b = fmtHM(tm.b), e = fmtHM(tm.e), prev = S.sleep[k];
        if (m < 30) { mark.textContent = 'Меньше 30 минут — проверь время'; return; }
        if (prev && prev.src === 'manual' && prev.b === b && prev.e === e) return;
        const rec = { src: 'manual', m: m, b: b, e: e };
        if (prev && prev.hc) rec.hc = prev.hc;
        S.sleep[k] = rec; save(); renderAll(); buzz('m');
        mark.textContent = '✓ Сохранено';
        drawInfo();
      };
      drawInfo();
      return h('div', null, sheetHead(k === tk() ? 'Сон прошлой ночью' : 'Сон: ночь на ' + fmtLong(k)),
        box,
        sleepDial(tm, commit),
        mark,
        del,
        !hcOn ? h('button', { class: 'link-btn', style: 'color:var(--a2)', onclick: () => Sheet.push(viewHealth()) }, 'Подтягивать сон из Samsung Health автоматически →')
          : hcState.sleepOk === false ? h('button', { class: 'link-btn', style: 'color:var(--a2)', onclick: hcAllowSleep }, 'Разрешить доступ ко сну →') : null);
    }
  };
}

/* Шаги */
function renderSteps() {
  const g = S.goals, d = day(D), st = steps(D), goal = g.stMin || 0;
  const fromHc = S.cfg.health.on && d.src === 'hc', manualOverHc = S.cfg.health.on && d.src === 'manual';
  $('stNum')._v = $('stNum')._v || 0;
  countTo($('stNum'), st);
  $('stOf').textContent = goal ? '/ ' + fmtN(goal) : 'шагов';
  $('stBadge').classList.toggle('hide', !fromHc && !manualOverHc);
  $('stBadge').classList.toggle('man', manualOverHc);
  $('stBadge').textContent = manualOverHc ? 'вручную' : 'авто';
  // Полоса: до верхней цели (или до основной, если верхней нет); отметка — основная цель
  const top = Math.max(g.stMax || 0, goal) || 10000;
  $('sb').style.width = clamp(st / top) * 100 + '%';
  $('sb').classList.toggle('done', !!goal && st >= goal);
  $('sbMark').style.left = (goal && top > goal ? goal / top * 100 : 100) + '%';
  $('sbMark').classList.toggle('hide', !(goal && top > goal));
  let status = '';
  if (!goal) status = st ? fmtN(st) + ' шагов' : 'Нажми, чтобы отметить шаги';
  else if (st >= (g.stMax || goal) && g.stMax > goal) status = '🔥 Максимум выполнен — ' + Math.round(st / goal * 100) + '% от цели';
  else if (st >= goal) status = '✓ Цель выполнена' + (g.stMax > goal ? ' · до максимума ' + fmtN(g.stMax - st) : '');
  else status = st ? 'Ещё ' + fmtN(goal - st) + ' до цели · ' + Math.round(st / goal * 100) + '%' : (S.cfg.health.on ? 'Шагов пока нет' : 'Нажми, чтобы отметить шаги');
  $('stGoal').textContent = status;
  $('stConnect').classList.toggle('hide', S.cfg.health.on);
  // Неделя — только если за неделю есть хоть какие-то шаги
  const wk = $('week'); wk.innerHTML = '';
  const days = []; for (let i = 6; i >= 0; i--) days.push(shift(D, -i));
  const vals = days.map(steps), mx = Math.max(top, ...vals) || 1;
  wk.classList.toggle('hide', !vals.some((v) => v > 0));
  days.forEach((k, i) => {
    wk.appendChild(h('div', { class: 'wb' + (goal && vals[i] >= goal ? ' ok' : '') + (k === D ? ' cur' : ''), onclick: (e) => { e.stopPropagation(); setDate(k); } },
      h('i', { style: 'height:' + Math.max(4, vals[i] / mx * 60) + 'px' }), h('span', { text: WDS[parse(k).getDay()] })));
  });
  if (goal) wk.appendChild(h('div', { class: 'gl', style: 'bottom:' + (17 + 6 + goal / mx * 60) + 'px' }));
}

// Шторка шагов: ползунок, ±500 и быстрые прибавки — без клавиатуры
function viewSteps() {
  const k = D, d0 = day(k), before = doneCount(k);
  const st = { v: steps(k) };
  const g = S.goals, MAX = Math.max(20000, (g.stMax || 0) * 2, st.v);
  return {
    render() {
      const big = h('div', { class: 'st-big' });
      const range = h('input', { type: 'range', min: '0', max: String(MAX), step: '100', value: String(st.v), class: 'st-range', 'aria-label': 'Шаги' });
      const upd = () => {
        big.innerHTML = '';
        append(big, [h('b', { text: fmtN(st.v) }), h('span', { text: g.stMin ? (st.v >= g.stMin ? '✓ цель ' + fmtN(g.stMin) : 'ещё ' + fmtN(g.stMin - st.v) + ' до цели') : 'шагов' })]);
        range.value = String(st.v);
        range.style.setProperty('--p', (st.v / MAX * 100) + '%');
      };
      const hcOn = S.cfg.health.on;
      const mark = h('div', { class: 'saved-mark st-saved', text: 'Сохраняется само' });
      const hcBox = h('div');
      let ct = null, celebrated = false;
      // Записать сразу: при отпускании ползунка, по кнопкам — и с короткой задержкой, пока тянешь
      const commit = () => {
        clearTimeout(ct);
        const d = day(k), v = st.v, nst = v ? String(v) : '';
        // совпало с авто-значением — значит, это не ручная правка
        const nsrc = hcOn && d.hc != null && v === d.hc ? 'hc' : v ? 'manual' : '';
        if (d.st === nst && d.src === nsrc) return;
        d.st = nst; d.src = nsrc; save(); renderAll();
        mark.textContent = '✓ Сохранено';
        drawHc();
        const n = S.habits.length;
        if (!celebrated && k === tk() && n && before < n && doneCount(k) === n) { celebrated = true; celebrate(); }
      };
      const set = (v, now) => { st.v = Math.max(0, Math.min(99999, Math.round(v))); upd(); clearTimeout(ct); if (now) commit(); else ct = setTimeout(commit, 350); };
      range.addEventListener('input', () => { set(+range.value); });
      range.addEventListener('change', () => { buzz('l'); commit(); });
      upd();
      // Вернуть авто-число после ручной правки
      const backToHc = () => {
        watchPerfect(k, () => { const d = day(k); d.src = 'hc'; d.st = d.hc != null ? String(d.hc) : ''; });
        save(); renderAll(); buzz('m'); Sheet.close();
        toast(d0.hc != null ? 'Шаги снова авто: ' + fmtN(d0.hc) : 'Шаги снова авто');
        hcSync(false);
      };
      function drawHc() {
        hcBox.innerHTML = ''; const d = day(k);
        if (hcOn && d.src === 'hc') hcBox.appendChild(h('p', { class: 'mut', style: 'margin:0 0 6px;font-size:13px', text: 'Сейчас число авто. Если поправишь вручную, будет твоё — вернуть авто можно здесь же.' }));
        else if (hcOn && d.src === 'manual') hcBox.appendChild(h('div', { class: 'msg', style: 'margin:0 0 10px' },
          'Сейчас твоё число' + (d.hc != null ? ', авто — ' + fmtN(d.hc) : '') + '.',
          h('button', { class: 'btn sec full', style: 'margin-top:10px;height:46px', onclick: backToHc }, '↺ Вернуть авто')));
      }
      drawHc();
      return h('div', null, sheetHead(k === tk() ? 'Шаги сегодня' : 'Шаги за ' + fmtLong(k)),
        hcBox,
        big,
        h('div', { class: 'stepper' },
          h('button', { class: 'step-btn', text: '−', 'aria-label': 'Минус 500', onclick: () => { set(st.v - 500); buzz('l'); } }),
          range,
          h('button', { class: 'step-btn', text: '+', 'aria-label': 'Плюс 500', onclick: () => { set(st.v + 500); buzz('l'); } })),
        h('div', { class: 'qchips', style: 'justify-content:center' },
          [1000, 2000, 5000].map((x) => h('button', { text: '+' + fmtN(x), onclick: () => { set(st.v + x); buzz('l'); } })),
          g.stMin ? h('button', { text: '= цель', onclick: () => { set(Math.max(st.v, g.stMin)); buzz('l'); } }) : null,
          h('button', { text: 'Сбросить', onclick: () => { set(0, true); buzz('l'); } })),
        mark);
    }
  };
}

/* Вода */
function renderWater() {
  const goal = S.goals.water;
  $('waterCard').classList.toggle('hide', !goal);
  if (!goal) return;
  const d = day(D), n = Math.min(16, Math.max(1, Math.round(goal / 250))), have = Math.round((d.w || 0) / 250);
  $('waterTxt').textContent = fmtG((d.w || 0) / 1000) + ' из ' + fmtG(goal / 1000) + ' л';
  const g = $('glasses'); g.innerHTML = '';
  for (let i = 0; i < Math.max(n, have + 1); i++) {
    const b = h('button', { class: 'glass' + (i < have ? ' on' : '') + (i === have ? ' next' : ''), 'aria-label': 'Стакан ' + (i + 1) });
    b.innerHTML = '<svg viewBox="0 0 40 50"><path class="gw" d="M9.5 18h21l-2.2 25.5a3 3 0 01-3 2.5h-10.6a3 3 0 01-3-2.5z"/><path class="gs" d="M7 5h26l-3.6 38.7A3 3 0 0126.4 46H13.6a3 3 0 01-3-2.3z"/></svg>';
    b.onclick = () => { const dd = day(D); dd.w = (i + 1 === have ? i : i + 1) * 250; save(); buzz('l'); renderWater(); };
    g.appendChild(b);
  }
}

/* Привычки: узлы переиспользуются, чтобы анимация срабатывала только у нажатой */
let habitSig = '', habitEls = {};
function renderHabits() {
  const l = $('list'), d = day(D), sig = S.habits.map((x) => x.id + x.t).join('|');
  if (sig !== habitSig) {
    habitSig = sig; habitEls = {}; l.innerHTML = '';
    if (!S.habits.length) l.appendChild(h('div', { class: 'empty', text: 'Добавь привычки во вкладке «Профиль».' }));
    S.habits.forEach((x) => {
      const b = h('button', { class: 'chk' });
      b.innerHTML = '<span class="box"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="t">' + esc(x.t) + '</span>';
      if (x.auto) b.classList.add('auto');
      b.onclick = () => {
        if (x.auto) { buzz('l'); toast(x.auto === 'weight' ? 'Отметится сама, когда запишешь вес за этот день' : 'Отметится сама, когда шаги дойдут до ' + fmtN(S.goals.stMin)); return; }
        watchPerfect(D, () => { const dd = day(D); if (dd.h[x.id]) delete dd.h[x.id]; else dd.h[x.id] = 1; buzz(dd.h[x.id] ? 'm' : 'l'); save(); });
        renderHabits();
      };
      l.appendChild(b); habitEls[x.id] = b;
    });
  }
  S.habits.forEach((x) => habitEls[x.id] && habitEls[x.id].classList.toggle('on', isDone(x, D)));
  const n = doneCount(D), all = S.habits.length;
  $('cnt').textContent = n + ' из ' + all;
  const sg = $('segs'); sg.innerHTML = '';
  for (let i = 0; i < all; i++) sg.appendChild(h('i', { class: i < n ? 'on' : '' }));
  $('dayCard').classList.toggle('perfect', all > 0 && n === all);
  const need = needCount();
  let str = 0, c = tk();
  if (doneCount(c) < need) c = shift(c, -1);
  while (all && doneCount(c) >= need) { str++; c = shift(c, -1); }
  $('streak').innerHTML = str > 0
    ? '<b>' + str + ' ' + plural(str, 'хороший день', 'хороших дня', 'хороших дней') + '</b>&nbsp;подряд (от ' + need + ' из ' + all + ' привычек)'
    : 'Хороший день — когда выполнено от ' + need + ' из ' + all + ' привычек.';
}

/* Текст с «- » строками → абзацы и список (окно «Что нового») */
function noteBody(text) {
  const out = []; let ul = null;
  String(text).split('\n').forEach((line) => {
    const m = line.match(/^\s*[-•*]\s+(.*)/);
    if (m) { if (!ul) { ul = h('ul', { class: 'nice' }); out.push(ul); } ul.appendChild(h('li', { text: m[1] })); }
    else if (line.trim()) { ul = null; out.push(h('p', { text: line })); }
  });
  return out;
}

/* =================== Еда =================== */
function mealByTime() { const hr = new Date().getHours(); return hr < 11 ? 'b' : hr < 16 ? 'l' : hr < 21 ? 'd' : 's'; }
// Пересчёт записи по продукту и количеству
function calc(ref, mode, q) {
  let f;
  if (ref.per === 100) f = (mode === 'g' ? q : q * (ref.ug || 100)) / 100;
  else f = q;
  return { k: Math.round(ref.k * f), p: r1(ref.p * f), f: r1(ref.f * f), c: r1(ref.c * f) };
}
function grams(ref, mode, q) { return ref.per === 100 ? (mode === 'g' ? q : q * (ref.ug || 100)) : 0; }
function amountText(e) {
  const ref = e.ref;
  if (ref.per === 100) {
    if (e.mode === 'x' && ref.u) return fmtG(e.q) + ' ' + ref.u + ' (' + Math.round(grams(ref, e.mode, e.q)) + ' г)';
    return Math.round(grams(ref, e.mode, e.q)) + ' г';
  }
  return e.q === 1 ? (ref.u || 'порция') : fmtG(e.q) + ' × ' + (ref.u || 'порция');
}
function defaultQty(ref) {
  if (ref.per === 100) return ref.ug ? { mode: 'x', q: 1 } : { mode: 'g', q: 100 };
  return { mode: 'x', q: 1 };
}
let lastAdded = '';
function addEntry(name, ref, mode, q, meal, silent) {
  const v = calc(ref, mode, q);
  const e = { id: uid(), n: name, meal: meal, mode: mode, q: q, k: v.k, p: v.p, f: v.f, c: v.c, ref: Object.assign({}, ref) };
  const k = D, list = foods(k);
  list.push(e); lastAdded = e.id;
  save(); renderAll(); buzz('m');
  if (!silent) toast('Добавлено в «' + MEAL_T[meal] + '»: ' + name + ' · ' + v.k + ' ккал', () => {
    const i = list.indexOf(e); if (i >= 0) { list.splice(i, 1); save(); renderAll(); }
  });
  return e;
}
// Сохранить продукт в «Мои продукты», чтобы он был под рукой и без интернета
function rememberProduct(p) {
  if (p.src === 'db') return;
  // Существующий продукт сохраняет свой id; новый из интернета — по штрихкоду; новый свой — всегда отдельный id
  // (раньше id строился из названия, и два «Творога» без марки сливались в один)
  let id = p.id && !String(p.id).startsWith('tmp') ? p.id : (p.code ? 'c' + p.code : (p.src === 'off' ? 'm' + hash(p.n + p.b) : ''));
  if (!id) {
    // Тот же продукт с теми же цифрами уже есть — не плодить дубликаты
    const same = Object.keys(S.products).map((k) => S.products[k]).find((x) => norm(x.n) === norm(p.n) && norm(x.b) === norm(p.b || '') && x.per === p.per && x.k === p.k && x.p === p.p && x.f === p.f && x.c === p.c);
    id = same ? same.id : 'm' + uid();
  }
  S.products[id] = { id: id, n: p.n, b: p.b || '', per: p.per, k: p.k, p: p.p, f: p.f, c: p.c, ug: p.ug || 0, u: p.u || '', code: p.code || '', src: p.src === 'off' ? 'off' : 'my', img: p.img || '' };
  p.id = id;
}

function renderFood() {
  const lib1 = fTab === 1;
  $('s1').classList.toggle('lib', lib1);
  [].forEach.call($('fTabs').children, (b) => b.classList.toggle('on', +b.getAttribute('data-f') === fTab));
  $('fDiary').classList.toggle('hide', lib1);
  $('fLib').classList.toggle('hide', !lib1);
  if (lib1) { $('fdate').textContent = 'Библиотека'; $('foodSub').textContent = 'Избранное, мои продукты и блюда'; renderLib(); return; }
  const g = S.goals, t = totals(D), today = D === tk();
  $('fdate').textContent = today ? 'Сегодня · ' + fmtLong(D) : dateTitle(D) + ' · ' + fmtLong(D);
  $('foodSub').textContent = 'Съедено ' + fmtN(t.k) + ' из ' + fmtN(g.kcal) + ' ккал';
  const sum = $('foodSum'); sum.innerHTML = '';
  const left = g.kcal - t.k;
  append(sum, [
    h('div', { class: 'sum-row' },
      h('div', null, h('span', { class: 'label', text: 'Съедено, ккал' }), h('div', { class: 'big nowrap', style: 'margin-top:8px' }, fmtN(t.k), h('small', { text: 'из ' + fmtN(g.kcal) }))),
      h('div', { style: 'text-align:right' }, h('span', { class: 'label', text: left >= 0 ? 'Осталось' : 'Сверх цели' }), h('div', { class: 'nowrap', style: 'font:800 22px var(--fd);margin-top:8px;color:' + (left >= 0 ? 'var(--tx)' : 'var(--warn)'), text: fmtN(Math.abs(left)) }))),
    h('div', { class: 'mini kc', style: 'margin-top:12px;height:8px' }, h('i', { style: 'width:' + clamp(t.k / (g.kcal || 1)) * 100 + '%' })),
    h('div', { class: 'macros' }, macroCells(t))
  ]);
  const box = $('meals'); box.innerHTML = '';
  const list = S.food[D] || [];
  const meals = MEALS.slice();
  if (list.some((e) => e.meal === 'o')) meals.push({ id: 'o', t: 'Другое', c: '155,160,174' });
  // Все приёмы пищи — в одной карточке; у каждого раздела своя цветная шапка и полоска слева от записей
  const diary = h('div', { class: 'card diary' });
  box.appendChild(diary);
  meals.forEach((m) => {
    const items = list.filter((e) => e.meal === m.id);
    const kc = items.reduce((a, e) => a + e.k, 0), pr = items.reduce((a, e) => a + e.p, 0);
    const sub = items.length ? items.length + ' ' + plural(items.length, 'запись', 'записи', 'записей') + (pr ? ' · белок ' + Math.round(pr) + ' г' : '') : 'пока пусто';
    const card = h('div', { class: 'msec' + (items.length ? '' : ' empty'), style: '--mc:' + (m.c || '155,160,174') },
      h('div', { class: 'msec-head' },
        h('span', { class: 'msec-ic', text: m.e || '🍽' }),
        h('div', { class: 'msec-t' }, h('b', { text: m.t }), h('small', { text: sub })),
        kc ? h('span', { class: 'msec-k', html: fmtN(kc) + ' <small>ккал</small>' }) : null,
        m.id !== 'o' ? h('button', { class: 'add-mini sm', 'aria-label': 'Добавить в ' + m.t, onclick: () => openAdd(m.id) }, icon(IC.plus)) : null));
    const rows = h('div', { class: 'msec-list' });
    if (!items.length) {
      // Пусто — предложить повторить этот приём пищи из предыдущего дня
      const prevK = shift(D, -1), prev = (S.food[prevK] || []).filter((e) => e.meal === m.id);
      if (prev.length && m.id !== 'o') {
        const pk = prev.reduce((a, e) => a + e.k, 0);
        card.appendChild(h('button', { class: 'btn sec full rep-btn', onclick: () => {
          const list = foods(D), added = prev.map((e) => Object.assign({}, e, { id: uid(), ref: Object.assign({}, e.ref) }));
          added.forEach((e) => list.push(e));
          save(); renderAll(); buzz('m');
          toast(m.t + ': повторено ' + added.length + ' ' + plural(added.length, 'запись', 'записи', 'записей'), () => {
            added.forEach((e) => { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); }); save(); renderAll();
          });
        } }, '↻ Повторить как вчера · ' + fmtN(pk) + ' ккал'));
      }
    }
    items.forEach((e) => {
      const macro = [e.p ? 'Б ' + fmtG(e.p) : '', e.f ? 'Ж ' + fmtG(e.f) : '', e.c ? 'У ' + fmtG(e.c) : ''].filter(Boolean).join(' · ');
      rows.appendChild(h('div', { class: 'it' + (e.id === lastAdded ? ' new' : '') },
        h('span', { class: 'n', onclick: () => openEdit(e) }, e.n, h('small', { text: amountText(e) + (macro ? ' · ' + macro : '') })),
        h('span', { class: 'k', html: fmtN(e.k) + ' <small>ккал</small>' }),
        h('button', { class: 'icon-btn', 'aria-label': 'Удалить', onclick: () => {
          const i = list.indexOf(e); if (i < 0) return;
          list.splice(i, 1); save(); renderAll(); buzz('l');
          toast('Удалено: ' + e.n, () => { list.splice(Math.min(i, list.length), 0, e); save(); renderAll(); });
        } }, icon(IC.x))));
    });
    if (items.length) card.appendChild(rows);
    if (items.length >= 2 && m.id !== 'o') rows.appendChild(h('button', { class: 'link-btn dish-save', onclick: () => Sheet.open(viewSaveDish(items, { b: 'Мой завтрак', l: 'Мой обед', d: 'Мой ужин', s: 'Мой перекус' }[m.id])) }, '★ Сохранить как блюдо'));
    diary.appendChild(card);
  });
  lastAdded = '';
}

/* ---------- Поиск продуктов ---------- */
let DB = null;
function db() {
  if (!DB) DB = (window.FOODS_DB || []).map((a, i) => ({ id: 'db' + i, n: a[0], b: '', per: 100, k: a[1], p: a[2], f: a[3], c: a[4], ug: a[5] || 0, u: a[6] || '', src: 'db' }));
  return DB;
}
function myProducts() { return Object.keys(S.products).map((id) => S.products[id]).sort((a, b) => a.n.localeCompare(b.n, 'ru')); }
function recents(limit) {
  const out = [], seen = {};
  const ks = Object.keys(S.food).sort().reverse();
  for (const k of ks) {
    const list = S.food[k];
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i], key = norm(e.n);
      if (seen[key]) continue;
      seen[key] = 1; out.push(e);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
/* ---------- Избранное ---------- */
function favKey(n, b) { return norm(n).trim() + '|' + norm(b || '').trim(); }
function findFav(n, b) { const k = favKey(n, b); return S.favs.find((x) => x.key === k) || null; }
// item: { n, b, img, ref, mode, q } — сохраняется вместе с привычной порцией
function toggleFav(item) {
  const k = favKey(item.n, item.b), i = S.favs.findIndex((x) => x.key === k);
  if (i >= 0) { S.favs.splice(i, 1); save(); renderAll(); buzz('l'); toast('Убрано из избранного'); return false; }
  S.favs.unshift({ key: k, n: item.n, b: item.b || '', img: item.img || '', ref: Object.assign({}, item.ref), mode: item.mode, q: item.q });
  save(); renderAll(); buzz('m'); toast('Добавлено в избранное ★');
  return true;
}
function starBtn(getItem) {
  const it = getItem();
  const b = h('button', { class: 'star' + (findFav(it.n, it.b) ? ' on' : ''), 'aria-label': 'Избранное' }, icon(IC.star));
  b.onclick = (ev) => { ev.stopPropagation(); b.classList.toggle('on', toggleFav(getItem())); };
  return b;
}

// Основа слова: «курица» → «кури», чтобы находилось «куриная грудка»
function stem(w) { return w.length > 5 ? w.slice(0, w.length - 2) : w.length > 4 ? w.slice(0, 4) : w; }
const SYN = { говядина: 'говяж', свинина: 'свин', курица: 'кури', кура: 'кури', картошка: 'картоф', картофель: 'картоф', макароны: 'макарон', паста: 'паст', яйца: 'яйц', яйцо: 'яйц', творог: 'творо', сыр: 'сыр', кофе: 'коф', гречка: 'греч' };
// Расстояние между словами (сколько букв поправить: вставка, удаление, замена, перестановка соседних)
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = [], cur;
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v; if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
// Похоже ли слово запроса на слово из названия (с учётом опечаток и недописанного окончания)
function fuzzyHit(w, part) {
  if (w.length < 4 || part.length < 3) return false;
  const max = w.length >= 7 ? 2 : 1;
  if (dist(w, part, max) <= max) return true;
  // недописанное слово с опечаткой: сравниваем с началом слова такой же длины
  return part.length > w.length && dist(w, part.slice(0, w.length), max) <= max;
}
function search(q) {
  const words = norm(q).split(/[\s,]+/).filter(Boolean);
  if (!words.length) return [];
  const forms = words.map((w) => [w, stem(w), SYN[w]].filter(Boolean));
  const score = (name) => {
    const s = norm(name), parts = s.split(/[\s,«»()\/.-]+/);
    let sc = 0;
    for (let i = 0; i < forms.length; i++) {
      const f = forms[i];
      if (f.some((x) => s.includes(x))) { sc += 0; continue; }
      if (f.some((x) => parts.some((p) => p.startsWith(x)))) { sc += 0.5; continue; }
      if (parts.some((p) => fuzzyHit(words[i], p))) { sc += 2; continue; }
      return -1;
    }
    const f0 = forms[0];
    return sc + (f0.some((x) => s.startsWith(x)) ? 0 : parts.some((p) => f0.some((x) => p.startsWith(x))) ? 1 : 2) + (/сух/.test(s) || s.includes(' сух') ? 0.4 : 0);
  };
  const res = [], seen = {};
  S.favs.forEach((f) => { const sc = score(f.n + ' ' + f.b); if (sc >= 0) { res.push({ sc: sc - 0.8, kind: 'fav', f: f }); seen[norm(f.n)] = 1; } });
  recents(60).forEach((e) => { const sc = score(e.n); if (sc >= 0 && !seen[norm(e.n)]) { res.push({ sc: sc - 0.5, kind: 'recent', e: e }); seen[norm(e.n)] = 1; } });
  myProducts().forEach((p) => { const sc = score(p.n + ' ' + p.b); if (sc >= 0 && !seen[norm(p.n)]) { res.push({ sc: sc - 0.3, kind: 'prod', p: p }); seen[norm(p.n)] = 1; } });
  db().forEach((p, i) => { const sc = score(p.n); if (sc >= 0 && !seen[norm(p.n)]) res.push({ sc: sc + i / 5000, kind: 'prod', p: p }); });
  return res.sort((a, b) => a.sc - b.sc).slice(0, 40);
}
function refSubtitle(p) {
  if (p.per === 100) return Math.round(p.k) + ' ккал / 100 г' + (p.ug && p.u ? ' · 1 ' + p.u + ' = ' + Math.round(p.ug) + ' г' : '');
  return Math.round(p.k) + ' ккал / ' + (p.u || 'порция');
}

/* ---------- Open Food Facts ---------- */
// В приложении запрос идёт через нативный HTTP Capacitor (без ограничений браузера), в браузере — обычный fetch
function offFetch(url) {
  const req = fetch(url, NATIVE ? { headers: { 'User-Agent': 'MoyPlan/1.0 (personal Android app)', Accept: 'application/json' } } : undefined)
    .then((r) => (typeof r.json === 'function' ? r.json() : r));
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000));
  return Promise.race([req, timeout]);
}
// Название, марка и фото — есть почти у всех товаров в базе, даже без калорийности
function offBasics(p) {
  const name = unent(p.product_name_ru || p.product_name || p.generic_name_ru || p.generic_name || p.abbreviated_product_name || p.product_name_en || p.product_name_uk || p.product_name_be || p.product_name_kk || '').trim();
  let b = Array.isArray(p.brands) ? p.brands[0] : String(p.brands || '').split(',')[0];
  b = unent(String(b || '').replace(/^xx:/, '').replace(/-/g, ' ')).trim();
  const img = p.image_front_small_url || p.image_small_url || '';
  return { n: name, b: b, img: /^https:\/\//.test(img) ? img : '' };
}
function offMap(p, code) {
  if (!p) return null;
  const nut = p.nutriments || {}, sq = n0(p.serving_quantity);
  // на 100 г; если указано только «на порцию» — пересчитываем через вес порции
  const per100 = (key) => {
    if (nut[key + '_100g'] != null && isFinite(+nut[key + '_100g'])) return +nut[key + '_100g'];
    if (sq && nut[key + '_serving'] != null && isFinite(+nut[key + '_serving'])) return nut[key + '_serving'] / sq * 100;
    return null;
  };
  let k = per100('energy-kcal');
  if (k == null) { const kj = per100('energy-kj') != null ? per100('energy-kj') : per100('energy'); if (kj != null) k = kj / 4.184; }
  const bs = offBasics(p);
  if (!bs.n || k == null) return null;
  return { id: 'tmp' + (code || p.code || uid()), n: bs.n, b: bs.b, per: 100, k: n0(k), p: n0(per100('proteins')), f: n0(per100('fat')), c: n0(per100('carbohydrates')), ug: sq, u: sq ? 'порция' : '', code: String(code || p.code || ''), src: 'off', img: bs.img };
}
const OFF_FIELDS = 'code,product_name,product_name_ru,generic_name,generic_name_ru,abbreviated_product_name,product_name_en,product_name_uk,product_name_be,product_name_kk,brands,nutriments,serving_quantity,image_front_small_url,image_small_url';
// { full } — всё есть; { part } — товар в базе есть, но без калорийности; null — товара нет
async function offBarcode(code) {
  const j = await offFetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=' + OFF_FIELDS);
  if (!(j && j.status === 1 && j.product)) return null;
  const full = offMap(j.product, code);
  return full ? { full: full } : { part: Object.assign(offBasics(j.product), { code: code }) };
}
// Кэш интернет-поиска на время работы приложения
const offCache = {};
// Названия в базе иногда приходят с HTML-кодами (&quot; и т.п.)
function unent(s) {
  return String(s).replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
async function offSearch(q) {
  const key = norm(q);
  if (offCache[key]) return offCache[key];
  // Только буквы и цифры: спецсимволы что-то значат для поисковика
  const words = norm(q).replace(/[^0-9a-zа-я%\s]/gi, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const url = (qq) => 'https://search.openfoodfacts.org/search?q=' + encodeURIComponent(qq) + '&langs=ru&page_size=50&fields=' + OFF_FIELDS;
  // 1) последнее слово — по началу («чиаба» → чиабатта); 2) если пусто — с поправкой на опечатки
  let j = await offFetch(url(words.map((w, i) => (i === words.length - 1 && w.length >= 3 ? w + '*' : w)).join(' ')));
  if (!(j && j.hits && j.hits.length)) j = await offFetch(url(words.map((w) => (w.length >= 4 ? w + '~' : w)).join(' ')));
  const seen = {}, list = [];
  (j && j.hits || []).forEach((x) => {
    const p = offMap(x, x.code); if (!p) return;
    const k = norm(p.n + '|' + p.b + '|' + Math.round(p.k));
    if (seen[k]) return; seen[k] = 1; list.push(p);
  });
  // Сначала с фото и русским названием
  list.sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0) || (/[а-яё]/i.test(b.n) ? 1 : 0) - (/[а-яё]/i.test(a.n) ? 1 : 0));
  return (offCache[key] = list.slice(0, 30));
}

/* ---------- Сканер штрихкодов ---------- */
async function scanCode() {
  const B = P.BarcodeScanner;
  if (!B) {
    const c = window.prompt('Камера-сканер работает в приложении на телефоне. Введи цифры штрихкода:');
    return c ? c.replace(/\D/g, '') : null;
  }
  try {
    const av = await B.isGoogleBarcodeScannerModuleAvailable();
    if (!av.available) {
      await B.installGoogleBarcodeScannerModule();
      toast('Скачиваю сканер от Google (один раз). Попробуй через минуту.');
      return null;
    }
  } catch (e) {}
  try {
    const r = await B.scan({ formats: ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E', 'CODE_128', 'QR_CODE', 'DATA_MATRIX'] });
    const b = r && r.barcodes && r.barcodes[0];
    return b ? String(b.rawValue || b.displayValue || '') : null;
  } catch (e) {
    const m = (e && e.message) || String(e);
    if (!/cancel/i.test(m)) toast('Сканер: ' + m);
    return null;
  }
}
// Достаём номер товара из того, что прочитал сканер:
// обычный штрихкод EAN/UPC; «Честный знак» (DataMatrix, GS1: 01 + 14 цифр GTIN); QR со ссылкой GS1 (…/01/14 цифр/…)
function cleanCode(raw) {
  let s = String(raw || '').trim().replace(/^\][A-Za-z]\d/, '').replace(/^\x1d/, '');
  let m = s.match(/^01(\d{14})/);
  if (!m) m = s.match(/\/01\/(\d{14})(?:\/|$|\?)/);
  if (m) s = m[1];
  if (/^\d{14}$/.test(s) && s[0] === '0') s = s.slice(1); // GTIN-14 → EAN-13
  return s;
}
// Один и тот же товар бывает записан по-разному: UPC-A (12 цифр) = EAN-13 с нулём впереди
function codeVariants(code) {
  const v = [code];
  if (code.length === 12) v.push('0' + code);
  if (code.length === 13 && code[0] === '0') v.push(code.slice(1));
  return v;
}
// o.manage — открыто из «Продуктов»: найденный товар сохраняется в «Мои продукты», а не в дневник
async function lookupCode(raw, meal, o) {
  o = o || {};
  const code = cleanCode(raw);
  if (!/^\d{6,14}$/.test(code)) { toast('Это не штрихкод продукта. Наведи камеру на полоски на упаковке.'); return; }
  const vs = codeVariants(code);
  const mine = myProducts().find((p) => p.code && vs.indexOf(p.code) >= 0);
  if (mine) { Sheet.go(o.manage ? viewNewProduct({ product: mine, manage: true }) : viewPortion(mine, { meal: meal })); return; }
  const wait = viewWait('Ищу продукт ' + code + '…');
  Sheet.go(wait);
  let r = null, err = false;
  try { for (let i = 0; i < vs.length && !r; i++) r = await offBarcode(vs[i]); } catch (e) { err = !r; }
  if (Sheet.top() !== wait) return;
  if (r && r.full) {
    buzz('ok');
    Sheet.replace(o.manage ? viewNewProduct({ pre: Object.assign({}, r.full, { code: code }), manage: true }) : viewPortion(r.full, { meal: meal }));
    return;
  }
  Sheet.replace(viewNewProduct({ code: code, meal: meal, manage: o.manage, pre: r && r.part, miss: r ? 'part' : err ? 'err' : 'none' }));
}

/* =================== Шторка (стек экранов) =================== */
const Sheet = {
  stack: [],
  // Пока шторка открыта, страница под ней заблокирована: жест листает только шторку, а не главный экран
  open(v) { this.stack = [v]; this.show(); document.documentElement.classList.add('sheet-open'); $('scrim').classList.add('on'); $('sheet').classList.add('on'); buzz('l'); },
  push(v) { this.stack.push(v); this.show(); },
  // Открыть поверх текущей шторки или новую, если ничего не открыто
  go(v) { if (this.isOpen()) this.push(v); else this.open(v); },
  // Вернуться к экрану v (например, из поиска продукта — обратно в конструктор блюда)
  popTo(v) { while (this.stack.length > 1 && this.top() !== v) this.stack.pop(); this.show(); },
  pop() { this.stack.pop(); if (!this.stack.length) return this.close(); this.show(); },
  top() { return this.stack[this.stack.length - 1]; },
  replace(v) { this.stack[this.stack.length - 1] = v; this.show(); },
  isOpen() { return this.stack.length > 0; },
  dirty: false,
  show() {
    const b = $('sheetBody'); b.innerHTML = '';
    b.appendChild(this.top().render());
    $('sheet').scrollTop = 0;
    this.dirty = false;
  },
  // Закрыть/вернуться по жесту — с вопросом, если в форме что-то набрано и не сохранено
  confirmLeave() { return !this.dirty || window.confirm('Закрыть без сохранения? Введённое пропадёт.'); },
  tryClose() { if (this.confirmLeave()) this.close(); else $('sheet').style.transform = ''; },
  tryBack() { if (!this.confirmLeave()) return; if (this.stack.length > 1) this.pop(); else this.close(); },
  close() {
    if (document.activeElement) document.activeElement.blur();
    this.stack = [];
    $('sheet').style.transform = '';
    $('sheet').classList.remove('on');
    $('scrim').classList.remove('on');
    document.documentElement.classList.remove('sheet-open');
  }
};
function sheetHead(title, right) {
  return h('div', { class: 'sh-head' },
    Sheet.stack.length > 1 ? h('button', { class: 'back', 'aria-label': 'Назад', onclick: () => Sheet.tryBack() }, icon(IC.left)) : null,
    h('h3', { text: title }), right || null);
}
function field(label, input, cls) { return h('div', { class: cls || '' }, h('label', { class: 'lbl', text: label }), input); }
function numIn(val, ph, mode) { return h('input', { class: 'in', type: 'text', inputmode: mode || 'decimal', value: val == null ? '' : String(val), placeholder: ph || '', autocomplete: 'off' }); }
function txtIn(val, ph) { return h('input', { class: 'in', type: 'text', value: val || '', placeholder: ph || '', autocomplete: 'off' }); }
// Выбор приёма пищи: четыре плитки со значком — сразу видно, куда попадёт еда
function mealSel(state, onChange) {
  const box = h('div', { class: 'mpick' });
  MEALS.forEach((m) => box.appendChild(h('button', {
    class: state.meal === m.id ? 'on' : '', 'aria-label': m.t,
    onclick: (ev) => { state.meal = m.id; [].forEach.call(box.children, (b) => b.classList.toggle('on', b === ev.currentTarget)); buzz('l'); if (onChange) onChange(); }
  }, h('span', { class: 'e', text: m.e }), h('span', { text: m.s }))));
  return box;
}
function opts(list, cur, onPick) {
  const box = h('div', { class: 'opts' });
  list.forEach((o) => box.appendChild(h('button', {
    class: 'opt' + (String(o.v) === String(cur) ? ' on' : ''),
    onclick: (ev) => { [].forEach.call(box.children, (b) => b.classList.toggle('on', b === ev.currentTarget)); buzz('l'); onPick(o.v); }
  }, h('span', { class: 'r' }), h('span', null, h('b', { text: o.t }), o.s ? h('small', { text: o.s }) : null))));
  return box;
}
function seg(list, cur, onPick, cls) {
  const box = h('div', { class: 'seg ' + (cls || '') });
  list.forEach((o) => box.appendChild(h('button', {
    class: String(o.v) === String(cur) ? 'on' : '', text: o.t,
    onclick: (ev) => { [].forEach.call(box.children, (b) => b.classList.toggle('on', b === ev.currentTarget)); buzz('l'); onPick(o.v); }
  })));
  return box;
}
function viewWait(text) { return { render: () => h('div', null, h('div', { class: 'spin' }), h('p', { class: 'mut', style: 'text-align:center', text: text })) }; }

/* ---------- Добавление еды ----------
   Сверху: приём пищи, поиск, три действия (скан, новый продукт, только ккал).
   Ниже: «Недавние / Продукты / Блюда» — по одному списку за раз. «Продукты» = избранное ★ + свои.
   o.pick(x) — режим «выбрать продукт для блюда»: вместо дневника продукт отдаётся конструктору блюда. */
function refOf(p) { return { per: p.per, k: p.k, p: p.p, f: p.f, c: p.c, ug: p.ug || 0, u: p.u || '' }; }
// Нет фото — спокойный значок «вилка и нож» (одинаковые буквы в каждой строке читались как кнопка «×»)
function letterTh() { return h('span', { class: 'th lt' }, icon('M7 3v7a2 2 0 004 0V3M9 12v9M17 3c-2.2 1.6-3 4-3 7h3v11')); }
function thumbEl(img, name) {
  if (!img) return letterTh(name);
  return h('img', { class: 'th', src: img, alt: '', loading: 'lazy', onerror: (ev) => ev.target.replaceWith(letterTh(name)) });
}
// Привязать отсканированный штрихкод к выбранному продукту — в следующий раз скан найдёт его сразу
function bindCode(p, code) {
  if (p.src === 'my' && p.id && S.products[p.id]) S.products[p.id].code = code;
  else rememberProduct(Object.assign(refOf(p), { id: null, n: p.n, b: p.b || '', img: p.img || '', code: code, src: 'my' }));
  save();
}
// Свои продукты, которых нет в избранном (избранное показывается отдельно, сверху)
function myNotFav() { const fk = {}; S.favs.forEach((f) => { fk[f.key] = 1; }); return myProducts().filter((p) => !fk[favKey(p.n, p.b)]); }
function dishSub(d) { return d.items.length + ' ' + plural(d.items.length, 'продукт', 'продукта', 'продуктов') + ' · ' + fmtN(dishKcal(d)) + ' ккал'; }
function newDish() { return { id: '', n: '', items: [] }; }
function openAdd(meal, o) { Sheet.open(viewAdd(meal || mealByTime(), o)); }
function viewAdd(meal, o) {
  o = o || {};
  const pick = o.pick || null;
  const st = { meal: meal, q: '', online: null, tab: '', bind: o.bindCode || '' };
  let resBox, inp;
  const portionOpts = (extra) => Object.assign({ meal: st.meal, bindCode: st.bind, pick: pick }, extra || {});
  function quickAdd(prod, mode, q) {
    if (pick) { pick({ n: prod.n, ref: refOf(prod), mode: mode, q: q }); return; }
    if (st.bind) bindCode(prod, st.bind);
    else if (prod.src === 'off' || prod.src === 'my') rememberProduct(prod);
    addEntry(prod.n, refOf(prod), mode, q, st.meal);
    Sheet.close();
  }
  // Строка списка: продукт (p) или готовая запись с порцией (opt.entry — недавнее, opt.fav — избранное)
  function row(p, opt) {
    const fav = opt && opt.fav, e = fav || (opt && opt.entry) || null;
    const prod = e ? Object.assign({ n: e.n, b: fav ? fav.b : '', img: fav ? fav.img : '', src: 'recent' }, e.ref) : p;
    const sub = e ? amountText(e) + ' · ' + fmtN(calc(e.ref, e.mode, e.q).k) + ' ккал' : refSubtitle(p);
    const isFav = !!fav || !!findFav(prod.n, prod.b);
    return h('div', { class: 'res' }, thumbEl(prod.img, prod.n),
      h('div', { class: 't', onclick: () => Sheet.push(viewPortion(prod, portionOpts(e ? { mode: e.mode, q: e.q } : null))) },
        h('b', null, prod.n, isFav ? h('span', { class: 'src fav', text: '★' }) : null),
        h('small', { text: (prod.b ? prod.b + ' · ' : '') + sub })),
      h('button', { class: 'plus', 'aria-label': 'Добавить сразу', onclick: () => { const dq = e ? { mode: e.mode, q: e.q } : defaultQty(p); quickAdd(prod, dq.mode, dq.q); } }, icon(IC.plus)));
  }
  function dishRow(d) {
    return h('div', { class: 'res' },
      h('span', { class: 'th dish', text: '🍽' }),
      h('div', { class: 't', onclick: () => Sheet.push(viewDish(d, st.meal)) }, h('b', null, d.n), h('small', { text: dishSub(d) })),
      h('button', { class: 'plus', 'aria-label': 'Добавить блюдо', onclick: () => { addDish(d, st.meal); Sheet.close(); } }, icon(IC.plus)));
  }
  const sec = (t) => h('div', { class: 'sec-t', text: t });
  const emptyLine = (t) => h('div', { class: 'empty-s', text: t });
  const act = (ic, label, fn) => h('button', { class: 'act', onclick: fn }, h('span', { class: 'act-ic' }, icon(ic)), h('span', { text: label }));
  function renderRes() {
    resBox.innerHTML = '';
    const q = st.q.trim();
    if (!q) {
      if (!pick && !st.bind) resBox.appendChild(h('div', { class: 'acts' },
        act(IC.scan, 'Сканировать', async () => { const c = await scanCode(); if (c) lookupCode(c, st.meal); }),
        act(IC.plus, 'Новый продукт', () => Sheet.push(viewNewProduct({ meal: st.meal }))),
        act(IC.edit, 'Только ккал', () => Sheet.push(viewQuick(st.meal)))));
      const my = myNotFav();
      if (!st.tab) st.tab = S.favs.length || my.length ? 'prod' : 'recent';
      const tabs = [{ v: 'recent', t: 'Недавние' }, { v: 'prod', t: 'Продукты' }].concat(pick ? [] : [{ v: 'dish', t: 'Блюда' }]);
      resBox.appendChild(h('div', { class: 'ltabs' }, tabs.map((t) => h('button', {
        class: st.tab === t.v ? 'on' : '', onclick: () => { st.tab = t.v; buzz('l'); renderRes(); }
      }, t.t))));
      const list = h('div', { class: 'res-list' });
      if (st.tab === 'recent') {
        const rec = recents(25);
        if (rec.length) rec.forEach((e) => list.appendChild(row(null, { entry: e })));
        else list.appendChild(emptyLine('Здесь появится то, что ты недавно ел. «+» справа добавляет сразу.'));
      } else if (st.tab === 'prod') {
        if (S.favs.length) { list.appendChild(sec('★ Избранное')); S.favs.forEach((f) => list.appendChild(row(null, { fav: f }))); }
        if (my.length) { list.appendChild(sec('Мои продукты')); my.forEach((p) => list.appendChild(row(p))); }
        if (!S.favs.length && !my.length) list.appendChild(emptyLine('Здесь будут избранные ★ и твои продукты — отсканированные и созданные. Найди что-нибудь поиском выше.'));
      } else {
        S.dishes.forEach((d) => list.appendChild(dishRow(d)));
        if (!S.dishes.length) list.appendChild(emptyLine('Блюдо — несколько продуктов, которые добавляются одним нажатием.'));
        list.appendChild(h('button', { class: 'add-line', onclick: () => Sheet.push(viewDish(newDish(), st.meal, true, true)) }, '+ Создать блюдо'));
      }
      resBox.appendChild(list);
      if (pick) resBox.appendChild(h('button', { class: 'btn sec full', onclick: () => Sheet.push(viewNewProduct({ meal: st.meal, pick: pick })) }, '+ Новый продукт'));
      else if (!st.bind) resBox.appendChild(h('button', { class: 'link-btn lib-link', onclick: () => openLibrary(st.tab === 'dish' ? 'dish' : 'prod') }, 'Управлять продуктами и блюдами →'));
      return;
    }
    if (/^\d{8,14}$/.test(q)) resBox.appendChild(h('button', { class: 'btn v full', style: 'margin:0 0 6px', onclick: () => lookupCode(q, st.meal) }, 'Найти по штрихкоду ' + q));
    // Один общий список: сначала своё и встроенная база (по похожести), следом — магазинные товары из интернета
    const res = search(q), qn = norm(q);
    const dishes = pick ? [] : S.dishes.filter((d) => norm(d.n).includes(qn) || (stem(qn).length >= 3 && norm(d.n).includes(stem(qn))));
    const list = h('div', { class: 'res-list' }), seen = {};
    dishes.forEach((d) => list.appendChild(dishRow(d)));
    res.forEach((r) => {
      const n = r.kind === 'fav' ? r.f.n : r.kind === 'recent' ? r.e.n : r.p.n; seen[norm(n)] = 1;
      list.appendChild(r.kind === 'fav' ? row(null, { fav: r.f }) : r.kind === 'recent' ? row(null, { entry: r.e }) : row(r.p));
    });
    const online = st.online && st.online.q === q ? st.online : null;
    if (online) online.list.forEach((p) => { if (!seen[norm(p.n)] || p.b) list.appendChild(row(p)); });
    resBox.appendChild(list);
    // Тихая строка состояния внизу вместо отдельного раздела
    let status = '';
    if (/^d+$/.test(q)) status = q.length >= 8 ? 'Похоже на штрихкод — нажми синюю кнопку выше.' : 'По цифрам ищется только штрихкод (8–14 цифр).';
    else if (q.length < 3) status = res.length ? '' : 'Набери хотя бы 3 буквы.';
    else if (!online) resBox.appendChild(h('div', { class: 'more-load' }, h('span', { class: 'spin sm' }), 'Ищу ещё в магазинных товарах…'));
    else if (online.err) resBox.appendChild(h('div', { class: 'more-load' }, 'Магазинные товары не загрузились. ', h('button', { class: 'link-btn', style: 'display:inline;margin:0;padding:0;color:var(--a2)', onclick: () => goOnline(true) }, 'Повторить')));
    else if (!list.children.length) status = 'Ничего не нашлось. Проверь написание или создай продукт.';
    if (status) resBox.appendChild(h('div', { class: 'empty-s', text: status }));
    resBox.appendChild(h('button', { class: 'btn sec more-btn', onclick: () => Sheet.push(viewNewProduct({ n: q, meal: st.meal, code: st.bind, pick: pick })) }, '+ Создать «' + q + '»'));
  }
  // Интернет-поиск запускается сам, когда пользователь перестал печатать
  async function goOnline(force) {
    const q = st.q.trim(); if (q.length < 3 || /^\d+$/.test(q)) return;
    if (!force && st.online && st.online.q === q) return;
    if (force) delete offCache[norm(q)];
    let list = [], err = false;
    try { list = await offSearch(q); } catch (e) { err = true; }
    if (st.q.trim() !== q) return; // пока ждали, запрос изменился
    st.online = { q: q, list: list, err: err };
    if (Sheet.top() === view) renderRes();
  }
  let tmr, otmr;
  const view = {
    render() {
      inp = h('input', { class: 'in', type: 'search', value: st.q, placeholder: pick ? 'Найти продукт для блюда' : 'Найти продукт или блюдо', autocomplete: 'off', enterkeyhint: 'search' });
      inp.addEventListener('input', () => {
        st.q = inp.value; clearTimeout(tmr); clearTimeout(otmr);
        tmr = setTimeout(renderRes, 120);
        otmr = setTimeout(goOnline, 650);
      });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); if (st.q.trim()) goOnline(); } });
      resBox = h('div');
      const titleText = () => pick ? 'Продукт для блюда' : st.bind ? 'Привязать штрихкод' : 'Добавить в ' + mealTo(st.meal);
      const picker = pick ? null : h('div', { class: 'meal-drop hide' });
      const chg = pick ? null : h('button', { class: 'meal-chg', onclick: () => { const open = picker.classList.toggle('hide'); chg.textContent = open ? 'Сменить ▾' : 'Готово ▴'; buzz('l'); } }, 'Сменить ▾');
      const head = sheetHead(titleText(), chg);
      if (picker) picker.appendChild(mealSel(st, () => { head.querySelector('h3').textContent = titleText(); picker.classList.add('hide'); chg.textContent = 'Сменить ▾'; }));
      const node = h('div', null, head,
        pick ? null : h('div', { class: 'sh-sub', text: (D === tk() ? 'Сегодня' : dateTitle(D) + ', ' + fmtLong(D)) + ' · выбери продукт, количество уточнишь потом' }),
        picker,
        st.bind ? h('div', { class: 'msg', style: 'margin:0 0 12px', text: 'Найди этот продукт по названию и выбери его — штрихкод ' + st.bind + ' запомнится, и в следующий раз скан сработает сразу.' }) : null,
        h('div', { class: 'search' }, inp),
        resBox);
      renderRes();
      if (st.q.trim()) goOnline();
      return node;
    }
  };
  return view;
}

/* ---------- Порция ----------
   o: { meal, mode, q, entry+day (правка записи), fav (избранное), product (свой продукт — можно изменить),
        lib (открыто из «Продуктов»), bindCode (привязать штрихкод), pick (отдать в блюдо), pickLabel } */
function viewPortion(p, o) {
  o = o || {};
  const ref = refOf(p), pick = o.pick || null;
  const dq = o.mode ? { mode: o.mode, q: o.q } : defaultQty(ref);
  const st = { meal: (o.entry && o.entry.meal !== 'o' ? o.entry.meal : o.meal) || mealByTime(), mode: dq.mode, q: dq.q };
  let totBox, qIn, addBtn = null;
  const btnText = () => 'Добавить в ' + mealTo(st.meal) + ' · ' + fmtN(calc(ref, st.mode, st.q || 0).k) + ' ккал';
  function upd() {
    const v = calc(ref, st.mode, st.q || 0);
    if (addBtn && !o.entry) addBtn.textContent = btnText();
    totBox.innerHTML = '';
    append(totBox, [
      h('div', null, h('b', { text: fmtN(v.k) }), h('span', { text: 'ккал' })),
      h('div', null, h('b', { text: fmtG(v.p) }), h('span', { text: 'белки' })),
      h('div', null, h('b', { text: fmtG(v.f) }), h('span', { text: 'жиры' })),
      h('div', null, h('b', { text: fmtG(v.c) }), h('span', { text: 'углев.' }))
    ]);
  }
  return {
    render() {
      qIn = h('input', { class: 'in', type: 'text', inputmode: 'decimal', value: fmtG(st.q), autocomplete: 'off' });
      qIn.addEventListener('input', () => {
        st.q = num(qIn.value) || 0;
        // «150» в режиме штук почти наверняка значит граммы
        if (ref.per === 100 && st.mode === 'x' && st.q > 20) { st.mode = 'g'; render2(); toast('Понял как граммы'); }
        upd();
      });
      qIn.addEventListener('focus', () => qIn.select());
      totBox = h('div', { class: 'pv-tot' });
      const setQ = (mode, q) => { st.mode = mode; st.q = q; qIn.value = fmtG(q); upd(); render2(); buzz('l'); };
      let sw = null;
      const chips = h('div', { class: 'qchips' });
      function render2() {
        chips.innerHTML = '';
        const list = st.mode === 'g' ? [50, 100, 150, 200, 300] : [0.5, 1, 1.5, 2, 3];
        list.forEach((x) => chips.appendChild(h('button', { text: st.mode === 'g' ? x + ' г' : '×' + fmtG(x), onclick: () => setQ(st.mode, x) })));
        if (sw) [].forEach.call(sw.children, (b) => b.classList.toggle('on', b.getAttribute('data-m') === st.mode));
      }
      if (ref.per === 100 && ref.ug && ref.u) {
        sw = h('div', { class: 'unit-sw' },
          h('button', { 'data-m': 'g', text: 'г', onclick: () => setQ('g', Math.round(grams(ref, st.mode, st.q || 1))) }),
          h('button', { 'data-m': 'x', text: ref.u, onclick: () => setQ('x', st.mode === 'x' ? st.q : r1((st.q || 0) / ref.ug) || 1) }));
      }
      const isEdit = !!o.entry;
      render2(); upd();
      const needQ = () => { if (st.q > 0) return true; toast('Укажи количество'); qIn.focus(); return false; };
      return h('div', null,
        sheetHead(isEdit ? 'Изменить' : pick ? (o.pickLabel ? 'Порция в блюде' : 'В блюдо') : o.lib ? 'Продукт' : 'Порция',
          pick ? null : starBtn(() => ({ n: p.n, b: p.b || '', img: p.img || '', ref: ref, mode: st.mode, q: st.q || 1 }))),
        o.bindCode ? h('div', { class: 'msg', style: 'margin:0 0 12px', text: 'Штрихкод ' + o.bindCode + ' привяжется к этому продукту.' }) : null,
        h('div', { class: 'pv-name', text: p.n }),
        h('div', { class: 'pv-sub', text: (p.b ? p.b + ' · ' : '') + refSubtitle(ref) }),
        totBox,
        h('label', { class: 'lbl', text: ref.per === 100 ? (st.mode === 'g' ? 'Сколько граммов' : 'Сколько') : 'Сколько порций' }),
        h('div', { class: 'qty' }, qIn, sw || (ref.per === 100 ? h('div', { class: 'unit-sw' }, h('button', { class: 'on', text: 'г' })) : null)),
        chips,
        pick ? null : h('label', { class: 'lbl', style: 'margin-top:16px', text: isEdit ? 'Приём пищи' : 'Куда добавить' }),
        pick ? null : mealSel(st, () => { if (addBtn && !isEdit) addBtn.textContent = btnText(); }),
        pick ? h('button', { class: 'btn full', onclick: () => { if (needQ()) pick({ n: p.n, ref: ref, mode: st.mode, q: st.q }); } }, o.pickLabel || 'Добавить в блюдо')
        : (addBtn = h('button', { class: 'btn full', onclick: () => {
          if (!needQ()) return;
          const vv = calc(ref, st.mode, st.q);
          if (vv.k > 3000 && !window.confirm('Получилось ' + fmtN(vv.k) + ' ккал за один раз. Всё верно?')) return;
          if (isEdit) {
            Object.assign(o.entry, { meal: st.meal, mode: st.mode, q: st.q, k: vv.k, p: vv.p, f: vv.f, c: vv.c });
            save(); renderAll(); buzz('m'); toast('Сохранено');
          } else {
            if (o.bindCode) bindCode(p, o.bindCode);
            else if (p.src === 'off' || p.src === 'my') rememberProduct(p);
            addEntry(p.n, ref, st.mode, st.q, st.meal);
          }
          Sheet.close();
        } }, isEdit ? 'Сохранить' : btnText())),
        o.fav && !isEdit && !pick ? h('button', { class: 'btn sec full', onclick: () => {
          if (!needQ()) return;
          Object.assign(o.fav, { mode: st.mode, q: st.q }); save(); renderAll(); buzz('m');
          toast('Обычная порция: ' + amountText(o.fav)); closeOrPop();
        } }, '★ Запомнить как обычную порцию') : null,
        o.product && !pick ? h('button', { class: 'btn sec full', onclick: () => Sheet.push(viewNewProduct({ product: o.product, manage: true })) }, '✎ Изменить продукт') : null,
        isEdit ? h('button', { class: 'btn danger-btn full', onclick: () => {
          const list = foods(o.day), i = list.indexOf(o.entry);
          if (i >= 0) { list.splice(i, 1); save(); renderAll(); toast('Удалено: ' + o.entry.n, () => { list.splice(i, 0, o.entry); save(); renderAll(); }); }
          Sheet.close();
        } }, 'Удалить запись') : null
      );
    }
  };
}
function openEdit(e) {
  Sheet.open(viewPortion(Object.assign({ n: e.n }, e.ref), { entry: e, day: D, mode: e.mode, q: e.q }));
}

/* ---------- Быстрая запись: только калории ---------- */
function viewQuick(meal) {
  const st = { meal: meal };
  return {
    render() {
      const n = txtIn('', 'Что съел'), k = numIn('', 'ккал', 'numeric'), p = numIn('', 'белки, г'), f = numIn('', 'жиры, г'), c = numIn('', 'углеводы, г');
      const keep = { on: true };
      const sw = h('button', { class: 'sw on', 'aria-label': 'Запомнить', onclick: () => { keep.on = !keep.on; sw.classList.toggle('on', keep.on); } });
      const goBtn = h('button', { class: 'btn full', onclick: () => {
          const name = n.value.trim(); if (!name) { toast('Напиши, что съел'); n.focus(); return; }
          const kc = k.value.trim() === '' ? 0 : Math.round(num(k.value));
          if (!isFinite(kc) || kc < 0 || kc > 5000) { toast('Калории: число от 0 до 5000'); k.focus(); return; }
          const ref = { per: 'x', k: kc, p: n0(num(p.value)), f: n0(num(f.value)), c: n0(num(c.value)), ug: 0, u: 'порция' };
          if (keep.on) rememberProduct(Object.assign({ n: name, src: 'my' }, ref));
          addEntry(name, ref, 'x', 1, st.meal);
          Sheet.close();
        } }, 'Добавить в ' + mealTo(st.meal));
      return h('div', null, sheetHead('Только калории'),
        h('div', { class: 'form' }, field('Название', n, 'full'), field('Калории', k), field('Белки, г', p), field('Жиры, г', f), field('Углеводы, г', c)),
        h('div', { class: 'chk-line' }, h('span', { style: 'font-weight:600', text: 'Запомнить в «Мои продукты»' }), sw),
        h('label', { class: 'lbl', style: 'margin-top:8px', text: 'Куда добавить' }),
        mealSel(st, () => { goBtn.textContent = 'Добавить в ' + mealTo(st.meal); }),
        goBtn);
    }
  };
}

/* ---------- Новый продукт (или неизвестный штрихкод) ----------
   o: { product (правка своего), pre (заготовка: из базы по штрихкоду), n, code, meal,
        manage (открыто из «Продуктов» — сохранить без добавления в дневник), miss: 'none' | 'part' | 'err' } */
function viewNewProduct(o) {
  o = o || {};
  const ex = o.product, pre = ex || o.pre || {};
  const has = (v) => v != null && v !== '';
  const toDiary = !ex && !o.manage;
  return {
    render() {
      const cd = pre.code || o.code || '';
      const n = txtIn(pre.n || o.n || '', 'Например, Творог «Домик»'), b = txtIn(pre.b || '', 'необязательно');
      const k = numIn(has(pre.k) ? r1(pre.k) : '', '0', 'decimal'), p = numIn(has(pre.p) ? r1(pre.p) : '', '0'), f = numIn(has(pre.f) ? r1(pre.f) : '', '0'), c = numIn(has(pre.c) ? r1(pre.c) : '', '0');
      const ug = numIn(pre.ug ? pre.ug : '', 'г', 'decimal'), u = txtIn(pre.u || '', 'шт, пачка…');
      const code = numIn(cd, 'необязательно', 'numeric');
      let banner = null;
      if (o.miss === 'none') banner = h('div', { class: 'msg w', style: 'margin:0 0 12px' },
        'Штрихкода ' + cd + ' нет в открытой базе — там есть далеко не все товары. ' + (o.manage ? 'Перепиши цифры с упаковки — один раз.' : 'Найди продукт по названию, и штрихкод привяжется к нему. Или перепиши цифры с упаковки.'),
        o.manage ? null : h('button', { class: 'btn v full', style: 'margin-top:10px', onclick: () => Sheet.replace(viewAdd(o.meal || mealByTime(), { bindCode: cd })) }, 'Найти по названию'));
      else if (o.miss === 'part') banner = h('div', { class: 'msg', style: 'margin:0 0 12px', text: 'Нашёл' + (pre.n ? ' «' + pre.n + '»' : ' товар') + ', но в базе нет калорийности. Впиши цифры с упаковки — один раз, дальше скан будет находить его сразу.' });
      else if (o.miss === 'err') banner = h('div', { class: 'msg w', style: 'margin:0 0 12px' }, 'Нет интернета или база не ответила.',
        h('button', { class: 'btn sec full', style: 'margin-top:10px', onclick: () => { Sheet.pop(); lookupCode(cd, o.meal, { manage: o.manage }); } }, 'Повторить поиск'));
      return h('div', null, sheetHead(ex ? 'Мой продукт' : 'Новый продукт'),
        banner,
        h('p', { class: 'mut', style: 'margin:0 0 12px;font-size:14px', text: 'Цифры есть на упаковке: «Пищевая ценность на 100 г».' }),
        h('div', { class: 'form' },
          field('Название', n, 'full'), field('Марка', b, 'full'),
          field('Ккал на 100 г', k), field('Белки на 100 г', p), field('Жиры на 100 г', f), field('Углеводы на 100 г', c),
          field('Порция, г', ug), field('Как называется порция', u),
          field('Штрихкод', code, 'full')),
        h('button', { class: 'btn full', onclick: () => {
          const name = n.value.trim(); if (!name) { toast('Напиши название'); n.focus(); return; }
          const kc = num(k.value); if (!isFinite(kc) || kc < 0 || kc > 950) { toast('Калории на 100 г: от 0 до 950'); k.focus(); return; }
          const g = n0(num(ug.value));
          const prod = { id: ex ? ex.id : null, n: name, b: b.value.trim(), per: 100, k: kc, p: n0(num(p.value)), f: n0(num(f.value)), c: n0(num(c.value)), ug: g, u: g ? (u.value.trim() || 'порция') : '', code: code.value.replace(/\D/g, ''), src: 'my', img: pre.img || '' };
          rememberProduct(prod); save(); renderAll();
          if (!toDiary) { buzz('m'); toast(ex ? 'Сохранено' : 'Сохранено в «Мои продукты»'); Sheet.dirty = false; closeOrPop(); return; }
          Sheet.replace(viewPortion(prod, { meal: o.meal, pick: o.pick }));
        } }, toDiary ? 'Сохранить и выбрать порцию' : 'Сохранить'),
        ex ? h('button', { class: 'btn danger-btn full', onclick: () => {
          if (!window.confirm('Удалить продукт «' + ex.n + '» из «Моих продуктов»? Записи в дневнике останутся.')) return;
          delete S.products[ex.id]; save(); renderAll(); closeOrPop(); toast('Продукт удалён');
        } }, 'Удалить продукт') : null);
    }
  };
}

/* ---------- «Продукты» на экране «Еда» ----------
   Две вкладки: «Продукты» (сверху избранное ★, ниже свои) и «Блюда» (можно собрать новое прямо здесь).
   Нажатие на продукт открывает его карточку: порция, «в дневник», избранное, правка. */
let fTab = 0, libTab = 'prod', lib = null;
function openLibrary(tab) {
  libTab = tab === 'dish' ? 'dish' : 'prod';
  fTab = 1;
  if (cur === 1) { Sheet.close(); renderFood(); window.scrollTo(0, 0); } else { tabDirty[1] = true; go(1); }
}
function setFTab(i) { if (fTab === i) return; fTab = i; buzz('l'); renderFood(); }
function rmFav(f) {
  const i = S.favs.indexOf(f); if (i < 0) return;
  S.favs.splice(i, 1); save(); renderAll(); buzz('l');
  toast('Убрано из избранного: ' + f.n, () => { S.favs.splice(Math.min(i, S.favs.length), 0, f); save(); renderAll(); });
}
function myProductFor(n, b) { const k = favKey(n, b); return myProducts().find((x) => favKey(x.n, x.b) === k) || null; }
function openProductCard(prod, fav, product) {
  Sheet.open(viewPortion(prod, { lib: true, fav: fav, product: product, mode: fav ? fav.mode : null, q: fav ? fav.q : null }));
}
function renderLib() {
  if (!lib) {
    const inp = h('input', { class: 'in', type: 'search', placeholder: 'Найти в своём списке', autocomplete: 'off', enterkeyhint: 'search' });
    inp.addEventListener('input', () => { lib.q = inp.value; drawLib(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    const tabs = h('div', { class: 'seg lib-seg' }), list = h('div', { class: 'card lib-list' });
    append($('fLib'), [h('div', { class: 'card lift lib-top' }, tabs, h('div', { class: 'search ls' }, inp)), list]);
    lib = { inp: inp, tabs: tabs, list: list, q: '' };
  }
  drawLib();
}
function drawLib() {
  const my = myNotFav();
  const T = [{ v: 'prod', t: 'Продукты', n: S.favs.length + my.length }, { v: 'dish', t: 'Блюда', n: S.dishes.length }];
  lib.tabs.innerHTML = '';
  T.forEach((t) => lib.tabs.appendChild(h('button', { class: libTab === t.v ? 'on' : '', onclick: () => { libTab = t.v; buzz('l'); drawLib(); } }, t.t, h('small', { text: String(t.n) }))));
  const l = lib.list; l.innerHTML = '';
  const q = norm(lib.q.trim()), ok = (s) => !q || norm(s).includes(q);
  const sec = (t) => h('div', { class: 'sec-t', text: t });
  if (libTab === 'prod') {
    const favs = S.favs.filter((f) => ok(f.n + ' ' + f.b)), mine = my.filter((p) => ok(p.n + ' ' + p.b));
    if (favs.length || mine.length) l.appendChild(h('p', { class: 'mut lib-hint', text: '★ — избранное: оно первым показывается при добавлении еды и помнит твою обычную порцию.' }));
    if (favs.length) {
      l.appendChild(sec('★ Избранное'));
      favs.forEach((f) => l.appendChild(h('div', { class: 'res' }, thumbEl(f.img, f.n),
        h('div', { class: 't', onclick: () => openProductCard(Object.assign({ n: f.n, b: f.b, img: f.img, src: 'fav' }, f.ref), f, myProductFor(f.n, f.b)) },
          h('b', null, f.n), h('small', { text: (f.b ? f.b + ' · ' : '') + 'обычно ' + amountText(f) + ' · ' + fmtN(calc(f.ref, f.mode, f.q).k) + ' ккал' })),
        h('button', { class: 'star on', 'aria-label': 'Убрать из избранного', onclick: () => rmFav(f) }, icon(IC.star)))));
    }
    if (mine.length) {
      l.appendChild(sec('Мои продукты'));
      mine.forEach((p) => {
        const dq = defaultQty(p);
        l.appendChild(h('div', { class: 'res' }, thumbEl(p.img, p.n),
          h('div', { class: 't', onclick: () => openProductCard(p, null, p) },
            h('b', null, p.n, p.code ? h('span', { class: 'src', text: 'штрихкод' }) : null), h('small', { text: (p.b ? p.b + ' · ' : '') + refSubtitle(p) })),
          starBtn(() => ({ n: p.n, b: p.b, img: p.img, ref: refOf(p), mode: dq.mode, q: dq.q }))));
      });
    }
    if (!favs.length && !mine.length) l.appendChild(h('div', { class: 'empty-s', text: q ? 'Ничего не нашлось.' : 'Пока пусто. Отмечай продукты звёздочкой ★, сканируй или создавай свои — они появятся здесь.' }));
    l.appendChild(h('div', { class: 'btns' },
      h('button', { class: 'btn sec', onclick: () => Sheet.open(viewNewProduct({ manage: true })) }, '+ Новый продукт'),
      h('button', { class: 'btn sec', onclick: async () => { const c = await scanCode(); if (c) lookupCode(c, mealByTime(), { manage: true }); } }, 'Сканировать')));
  } else {
    const ds = S.dishes.filter((d) => ok(d.n));
    if (ds.length) l.appendChild(h('p', { class: 'mut lib-hint', text: 'Несколько продуктов, которые добавляются в дневник одним нажатием.' }));
    ds.forEach((d) => l.appendChild(h('div', { class: 'res' }, h('span', { class: 'th dish', text: '🍽' }),
      h('div', { class: 't', onclick: () => Sheet.open(viewDish(d, mealByTime(), true)) }, h('b', null, d.n), h('small', { text: dishSub(d) })),
      h('button', { class: 'plus', 'aria-label': 'Добавить в дневник', onclick: () => addDish(d, mealByTime()) }, icon(IC.plus)))));
    if (!ds.length) l.appendChild(h('div', { class: 'empty-s', text: q ? 'Ничего не нашлось.' : 'Блюд пока нет. Собери первое: например, «Мой завтрак» — творог, банан и кофе.' }));
    l.appendChild(h('button', { class: 'btn full', onclick: () => Sheet.open(viewDish(newDish(), mealByTime(), true, true)) }, '+ Новое блюдо'));
  }
}

/* =================== Вес =================== */
function avg(a, b) {
  const t = parse(tk()); let sum = 0, n = 0;
  sorted(S.weights).forEach((k) => { const ago = Math.round((t - parse(k)) / 86400000); if (ago >= a && ago <= b) { sum += S.weights[k]; n++; } });
  return n ? sum / n : null;
}
function weightMode() {
  const gw = S.profile.gw, cur = lastWeight();
  if (!gw || !cur) return 'lose';
  return gw < cur - 0.5 ? 'lose' : gw > cur + 0.5 ? 'gain' : 'keep';
}
function renderWeight() {
  const tw = S.weights[tk()], lw = lastWeight(), lt = lastOf(S.waist);
  $('pWs').textContent = tw ? 'Сегодня ' + fmt1(tw) + ' кг' : lw ? 'Последний ' + fmt1(lw) + ' кг' : 'Записать';
  $('pTs').textContent = lt ? 'Последний ' + fmtG(lt) + ' см' : 'Записать';
  const a = avg(0, 6), b = avg(7, 13), m = $('wmsg'), dl = $('wdelta');
  m.innerHTML = ''; dl.innerHTML = '';
  if (a === null) { $('wavg').textContent = '—'; $('wavg')._v = 0; $('wunit').textContent = ''; }
  else { if (!$('wavg')._v) $('wavg')._v = Math.floor(a) - 3; countTo($('wavg'), r1(a), 1); $('wunit').textContent = 'кг'; }
  if (a === null) $('wprev').textContent = 'Записывай вес каждое утро, через неделю появится среднее.';
  else if (b === null) $('wprev').textContent = 'Для сравнения нужно две недели записей.';
  else {
    const loss = b - a, mode = weightMode(), pace = S.profile.pace || 0.5;
    $('wprev').textContent = 'Неделей раньше: ' + fmt1(b) + ' кг';
    let t, w = false;
    if (mode === 'lose') {
      if (loss > Math.max(1, pace * 2)) { t = 'Падает быстрее ' + fmtG(Math.max(1, pace * 2)) + ' кг в неделю. Добавь еды, иначе не продержишься.'; w = true; }
      else if (loss >= Math.min(0.3, pace * 0.6)) t = 'Темп хороший, ничего не меняй.';
      else { t = 'Почти не падает. Если так 3 недели подряд: минус 200 ккал или плюс 2–3 тысячи шагов.'; w = true; }
    } else if (mode === 'gain') {
      if (-loss > 0.7) { t = 'Растёт быстрее 0,7 кг в неделю. Можно немного убавить калории.'; w = true; }
      else if (-loss >= 0.1) t = 'Набор идёт ровно, так держать.';
      else { t = 'Вес не растёт. Если так 2–3 недели: плюс 200 ккал.'; w = true; }
    } else {
      if (Math.abs(loss) <= 0.3) t = 'Вес стабилен — то, что нужно.';
      else { t = 'Вес уходит от цели. Сверь калории с целью на неделю.'; w = true; }
    }
    dl.innerHTML = '<span class="delta ' + (w ? 'warn' : 'good') + '">' + (loss >= 0 ? '−' : '+') + fmt1(Math.abs(loss)) + ' кг за неделю</span>';
    m.innerHTML = '<div class="msg' + (w ? ' w' : '') + '">' + t + '</div>';
  }
  renderGoalCard();
  { const wt = $('wTip'); wt.innerHTML = ''; append(wt, tipEl(tipWeight())); }
  { const lw0 = lastWeight(); $('wavgPill').textContent = lw0 ? 'сейчас ' + fmtG(lw0) + ' кг' : 'нет записей'; }
  renderWaistCard();
  [].forEach.call($('wRange').children, (x) => x.classList.toggle('on', +x.getAttribute('data-v') === S.cfg.wRange));
  if (cur === 2) renderChart();
}
function renderGoalCard() {
  const c = $('goalCard'), gw = S.profile.gw, now = lastWeight();
  c.classList.toggle('hide', !gw || !now);
  if (!gw || !now) return;
  const start = S.profile.start || firstWeight() || now;
  const mode = gw < start ? 'lose' : 'gain';
  const total = Math.abs(start - gw), done = mode === 'lose' ? start - now : now - start;
  const left = r1(Math.abs(now - gw));
  const reached = mode === 'lose' ? now <= gw : now >= gw;
  const pace = S.profile.pace || 0.5;
  c.innerHTML = '';
  append(c, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Цель по весу' }), h('span', { class: 'pill', text: fmtG(gw) + ' кг' })),
    h('div', { class: 'big', style: 'font-size:30px' }, reached ? 'Цель достигнута 🎉' : fmtG(left), reached ? null : h('small', { text: 'кг осталось' })),
    h('div', { class: 'gbar' }, h('i', { style: 'width:' + (total ? clamp(done / total) * 100 : 100) + '%' })),
    h('div', { class: 'gends' }, h('span', { text: 'Старт ' + fmtG(start) }), h('span', { text: 'Сейчас ' + fmtG(now) }), h('span', { text: 'Цель ' + fmtG(gw) })),
    !reached && mode === 'lose' ? h('div', { class: 'mut', style: 'margin-top:10px;font-size:14px', text: 'При темпе ' + fmtG(pace) + ' кг в неделю — примерно ' + Math.ceil(left / pace) + ' ' + plural(Math.ceil(left / pace), 'неделя', 'недели', 'недель') + '.' }) : null
  ]);
}
function saveWeight(raw, k) {
  k = k || D;
  const v = num(raw);
  if (!isFinite(v) || v < 30 || v > 300) { toast('Вес: число от 30 до 300 кг'); return false; }
  watchPerfect(k, () => { S.weights[k] = r1(v); applyAuto(k); });
  applyAutoGoals();
  save(); renderAll(); buzz('m');
  toast('Вес записан: ' + fmt1(r1(v)) + ' кг');
  return true;
}
/* ---------- Замеры: общая шторка ввода, карточка «Талия», история ---------- */
const MEAS = {
  w: { store: () => S.weights, unit: 'кг', step: 0.1, min: 30, max: 300, title: 'Вес', fmt: fmt1, def: 80 },
  t: { store: () => S.waist, unit: 'см', step: 0.5, min: 30, max: 250, title: 'Талия', fmt: fmtG, def: 90 }
};
function lastOf(o) { const ks = sorted(o); return ks.length ? o[ks[ks.length - 1]] : null; }
// Шторка ввода замера за день dayKey (с главной — выбранный день, с «Прогресса» — сегодня)
function viewMeasure(kind, dayKey) {
  const M = MEAS[kind];
  return {
    render() {
      const k = dayKey || D, store = M.store(), cur0 = store[k] || lastOf(store);
      const inp = h('input', { type: 'text', inputmode: 'decimal', value: cur0 ? M.fmt(cur0) : '', placeholder: '0', enterkeyhint: 'done', autocomplete: 'off' });
      const step = (d) => { let v = num(inp.value); if (!isFinite(v)) v = lastOf(store) || M.def; inp.value = M.fmt(Math.round((v + d) * 10) / 10); buzz('l'); };
      const go = () => {
        if (kind === 'w') { if (saveWeight(inp.value, k)) Sheet.close(); return; }
        const v = num(inp.value);
        if (!isFinite(v) || v < M.min || v > M.max) { toast('Талия: число от ' + M.min + ' до ' + M.max + ' см'); return; }
        S.waist[k] = r1(v); save(); renderAll(); buzz('m'); toast('Талия записана: ' + fmtG(r1(v)) + ' см'); Sheet.close();
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      return h('div', null, sheetHead(M.title + (k === tk() ? ' сегодня' : ' за ' + fmtLong(k))),
        h('div', { class: 'stepper' }, h('button', { class: 'step-btn', text: '−', onclick: () => step(-M.step) }), inp, h('button', { class: 'step-btn', text: '+', onclick: () => step(M.step) })),
        h('div', { class: 'unit', text: M.unit + ' · кнопки меняют на ' + fmtG(M.step) + (kind === 't' ? ' · лентой на уровне пупка' : '') }),
        h('button', { class: 'btn full', onclick: go }, 'Записать'));
    }
  };
}
function viewWeight() { return viewMeasure('w', D); }

function renderWaistCard() {
  const c = $('waistCard'); c.innerHTML = '';
  const ks = sorted(S.waist);
  c.appendChild(h('div', { class: 'card-head' }, h('h2', { text: 'Талия' }), h('span', { class: 'pill', text: 'раз в 2 недели' })));
  if (!ks.length) {
    c.appendChild(h('div', { class: 'empty', text: 'Замеров пока нет. Нажми «Талия» в карточке «Записать замер» наверху.' }));
    return;
  }
  const last = S.waist[ks[ks.length - 1]], first = S.waist[ks[0]], diff = r1(last - first);
  const daysAgo = Math.round((parse(tk()) - parse(ks[ks.length - 1])) / 86400000);
  append(c, [
    h('div', { class: 'big', style: 'font-size:34px' }, fmtG(last), h('small', { text: 'см' })),
    ks.length > 1 ? h('span', { class: 'delta ' + (diff <= 0 ? 'good' : 'warn'), text: (diff > 0 ? '+' : diff < 0 ? '−' : '') + fmtG(Math.abs(diff)) + ' см с ' + fmtD(ks[0]) }) : null,
    h('div', { class: 'mut', style: 'margin-top:10px;font-size:14px', text: daysAgo === 0 ? 'Последний замер — сегодня.' : 'Последний замер ' + daysAgo + ' ' + plural(daysAgo, 'день', 'дня', 'дней') + ' назад' + (daysAgo >= 14 ? ' — пора снова измерить.' : '.') })
  ]);
}

// История замеров: вес и талия, с удалением
function viewHistory(kind0) {
  const st = { kind: kind0 || 'w', all: false };
  const view = {
    render() {
      const M = MEAS[st.kind], store = M.store(), ks = sorted(store).reverse();
      const list = h('div');
      if (!ks.length) list.appendChild(h('div', { class: 'empty', text: 'Записей пока нет.' }));
      (st.all ? ks : ks.slice(0, 20)).forEach((k, i) => {
        const prev = ks[i + 1], d = prev != null ? r1(store[k] - store[prev]) : null;
        list.appendChild(h('div', { class: 'li' },
          h('div', { class: 't' }, fmtLong(k) + ', ' + WDS[parse(k).getDay()].toLowerCase(), d !== null && d !== 0 ? h('small', { text: (d > 0 ? '+' : '−') + M.fmt(Math.abs(d)) + ' ' + M.unit + ' к прошлому' }) : null),
          h('b', { class: 'hval', text: M.fmt(store[k]) + ' ' + M.unit }),
          h('button', { class: 'icon-btn', 'aria-label': 'Удалить', onclick: () => {
            if (!window.confirm('Удалить ' + (st.kind === 'w' ? 'вес' : 'талию') + ' за ' + fmtLong(k) + ' (' + M.fmt(store[k]) + ' ' + M.unit + ')?')) return;
            const v = store[k]; delete store[k];
            if (st.kind === 'w') S.cfg.health.skipW[k] = 1; // не возвращать из Health Connect
            save(); renderAll(); Sheet.show();
            toast('Запись удалена', () => { store[k] = v; if (st.kind === 'w') delete S.cfg.health.skipW[k]; save(); renderAll(); if (Sheet.top() === view) Sheet.show(); });
          } }, icon(IC.x))));
      });
      return h('div', null, sheetHead('История замеров'),
        seg([{ v: 'w', t: 'Вес' }, { v: 't', t: 'Талия' }], st.kind, (v) => { st.kind = v; st.all = false; Sheet.show(); }),
        h('div', { style: 'height:8px' }), list,
        !st.all && ks.length > 20 ? h('button', { class: 'btn sec full', onclick: () => { st.all = true; Sheet.show(); } }, 'Показать все (' + ks.length + ')') : null);
    }
  };
  return view;
}

/* =================== Профиль и цели =================== */
const round50 = (v) => Math.round(v / 50) * 50;
const round5 = (v) => Math.round(v / 5) * 5;
function calcGoals(pr) {
  const w = pr.w, gw = pr.gw || w;
  const bmr = 10 * w + 6.25 * pr.h - 5 * pr.age + (pr.sex === 'f' ? -161 : 5);
  const tdee = bmr * pr.act;
  const mode = gw < w - 0.5 ? 'lose' : gw > w + 0.5 ? 'gain' : 'keep';
  let kcal = mode === 'lose' ? tdee - pr.pace * 1100 : mode === 'gain' ? tdee + 300 : tdee;
  kcal = round50(Math.max(pr.sex === 'f' ? 1200 : 1500, kcal));
  const refW = mode === 'lose' ? Math.max(gw, w * 0.85) : w;
  const pMin = round5(refW * 1.2), pMax = round5(refW * 1.6);
  const fat = round5(kcal * 0.28 / 9);
  const carb = Math.max(50, round5((kcal - (pMin + pMax) / 2 * 4 - fat * 9) / 4));
  const water = Math.min(3000, Math.max(1500, Math.round(w * 30 / 250) * 250));
  return { kcal: kcal, kMin: round50(kcal - 300), kMax: round50(kcal + 100), pMin: pMin, pMax: pMax, fat: fat, carb: carb, water: water, tdee: Math.round(tdee), mode: mode };
}
function profileReady(pr) { return pr.sex && pr.age >= 12 && pr.h >= 120 && pr.w >= 30; }

/* ---------- Строка со степпером: «название — число — − / +» (удержание листает, ускоряясь) ---------- */
function stepRow(o) {
  const fmt = o.fmt || ((v) => fmtN(v));
  let v = o.value;
  const valEl = h('b', { class: 'sv' });
  const show = () => { valEl.innerHTML = ''; append(valEl, [fmt(v), o.unit ? h('small', { text: ' ' + o.unit }) : null]); };
  const set = (nv, silent) => {
    nv = Math.max(o.min, Math.min(o.max, Math.round(nv / o.step) * o.step));
    nv = Math.round(nv * 10) / 10;
    if (nv === v) return false;
    v = nv; show(); if (!silent && o.onChange) o.onChange(v);
    return true;
  };
  // Удержание: первое нажатие — шаг, потом повтор, через секунду — крупными шагами
  const holdBtn = (dir, label) => {
    const b = h('button', { class: 'sbtn', 'aria-label': label, text: dir > 0 ? '+' : '−' });
    let t1 = null, t2 = null, n = 0;
    const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = null; };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); n = 0;
      if (set(v + dir * o.step)) buzz('l');
      t1 = setTimeout(() => { t2 = setInterval(() => { n++; set(v + dir * o.step * (n > 12 ? (o.fast || 10) : 1)); }, 80); }, 380);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
    b.addEventListener('click', (e) => e.preventDefault());
    return b;
  };
  show();
  const note = h('span', { class: 'gnote' });
  const el = h('div', { class: 'srow' },
    h('div', { class: 'sl' }, o.icon ? h('span', { class: 'si', text: o.icon }) : null, h('span', null, o.label, o.sub ? h('small', { text: o.sub }) : null)),
    h('div', { class: 'sctl' }, holdBtn(-1, 'Меньше'), valEl, holdBtn(1, 'Больше')), note);
  el.get = () => v;
  // Программная установка — без округления до шага (авто-значения могут быть «между» шагами)
  el.set = (nv) => { nv = Math.round(Math.max(o.min, Math.min(o.max, nv)) * 10) / 10; if (nv !== v) { v = nv; show(); } };
  el.note = note;
  el.fmt = fmt;
  el.unit = o.unit || '';
  return el;
}
function gcard(title, icon, kids) {
  return h('div', { class: 'gcard' }, title ? h('div', { class: 'gtitle' }, icon ? h('span', { text: icon }) : null, title) : null, kids);
}

// Доли БЖУ в калориях — наглядной полоской
function macroSplit(g) {
  const pk = (g.pMin + g.pMax) / 2 * 4, fk = g.fat * 9, ck = g.carb * 4, tot = pk + fk + ck || 1;
  const diff = Math.round(tot - g.kcal);
  return h('div', { class: 'msplit' },
    h('div', { class: 'mbar' },
      h('i', { class: 'p', style: 'width:' + (pk / tot * 100) + '%' }), h('i', { class: 'f', style: 'width:' + (fk / tot * 100) + '%' }), h('i', { class: 'c', style: 'width:' + (ck / tot * 100) + '%' })),
    h('div', { class: 'mleg' },
      h('span', null, h('i', { class: 'p' }), 'Белки ' + Math.round(pk / tot * 100) + '%'),
      h('span', null, h('i', { class: 'f' }), 'Жиры ' + Math.round(fk / tot * 100) + '%'),
      h('span', null, h('i', { class: 'c' }), 'Углеводы ' + Math.round(ck / tot * 100) + '%')),
    h('div', { class: 'mut', style: 'font-size:13px;margin-top:6px', text: 'БЖУ дают ≈ ' + fmtN(tot) + ' ккал' + (Math.abs(diff) > 150 ? ' — ' + (diff > 0 ? 'больше' : 'меньше') + ' цели на ' + fmtN(Math.abs(diff)) : ' — совпадает с целью ✓') }));
}

/* ---------- Цели: авто по профилю + свои значения поверх ----------
   Каждая цель либо авто (считается из профиля и последнего веса), либо своя (goalOv[k]).
   Зависимые авто-цели считаются от итоговых: задал свои калории — коридор, жиры и углеводы подстроятся под них.
   Без заполненного профиля авто = стандартные значения. */
function profNow() { return Object.assign({}, S.profile, { w: lastWeight() || S.profile.start || 0 }); }
function goalsFor(st, ovIn, keepWater) {
  const ov = ovIn || (st.cfg && st.cfg.goalOv) || {}, d = defGoals();
  const ws = Object.keys(st.weights || {}).sort(), lw = ws.length ? st.weights[ws[ws.length - 1]] : 0;
  const pr = Object.assign({}, st.profile, { w: lw || (st.profile && st.profile.start) || 0 });
  const c = profileReady(pr) ? calcGoals(pr) : null;
  const pick = (k, v) => (ov[k] != null ? ov[k] : v);
  const g = {};
  g.kcal = pick('kcal', c ? c.kcal : d.kcal);
  g.kMin = pick('kMin', round50(g.kcal - 300));
  g.kMax = pick('kMax', round50(g.kcal + 100));
  g.pMin = pick('pMin', c ? c.pMin : d.pMin);
  g.pMax = pick('pMax', c ? c.pMax : d.pMax);
  g.fat = pick('fat', round5(g.kcal * 0.28 / 9));
  g.carb = pick('carb', Math.max(50, round5((g.kcal - (g.pMin + g.pMax) / 2 * 4 - g.fat * 9) / 4)));
  g.water = pick('water', c ? c.water : d.water);
  g.stMin = pick('stMin', d.stMin);
  g.stMax = pick('stMax', d.stMax);
  if (g.kMin > g.kcal) g.kMin = g.kcal;
  if (g.kMax < g.kcal) g.kMax = g.kcal;
  if (g.pMax < g.pMin) g.pMax = g.pMin;
  if (g.stMax < g.stMin) g.stMax = g.stMin;
  if (!keepWater && st.cfg && st.cfg.waterOff) g.water = 0;
  return g;
}
function ovCount() { return Object.keys(S.cfg.goalOv || {}).length; }
function applyAutoGoals() {
  const before = JSON.stringify(S.goals);
  S.goals = goalsFor(S);
  return JSON.stringify(S.goals) !== before;
}

/* ---------- Экран «Профиль»: только данные о себе ---------- */
function viewProfileEdit() {
  const lw = lastWeight();
  const pr = Object.assign({ name: '', sex: '', age: 30, h: 170, act: 1.375, pace: 0.5, gw: 0 }, S.profile);
  if (!pr.age) pr.age = 30; if (!pr.h) pr.h = pr.sex === 'f' ? 165 : 178;
  pr.w = lw || S.profile.start || (pr.sex === 'f' ? 70 : 85); if (!pr.gw) pr.gw = pr.w;
  return {
    render() {
      const nm = txtIn(pr.name || '', 'Как к тебе обращаться');
      const paceBox = h('div');
      const drawPace = () => { paceBox.innerHTML = ''; if (pr.gw < pr.w - 0.5) append(paceBox, [h('div', { class: 'sec-t', text: 'Темп похудения' }), opts(PACE, pr.pace, (v) => { pr.pace = v; })]); };
      const rA = stepRow({ label: 'Возраст', value: pr.age, step: 1, min: 12, max: 100, fmt: (v) => v + ' ' + plural(v, 'год', 'года', 'лет'), fast: 5, onChange: (v) => { pr.age = v; } });
      const rH = stepRow({ label: 'Рост', value: pr.h, step: 1, min: 120, max: 230, unit: 'см', fast: 5, onChange: (v) => { pr.h = v; } });
      const rW = stepRow({ label: 'Вес сейчас', sub: lw ? 'из последней записи' : '', value: r1(pr.w), step: 0.1, min: 30, max: 300, unit: 'кг', fmt: fmtG, fast: 10, onChange: (v) => { pr.w = v; pr.wTouched = true; drawPace(); } });
      const rG = stepRow({ label: 'Цель по весу', value: r1(pr.gw), step: 0.5, min: 30, max: 300, unit: 'кг', fmt: fmtG, fast: 4, onChange: (v) => { pr.gw = v; drawPace(); } });
      drawPace();
      const nOv = ovCount();
      return h('div', null, sheetHead('Профиль'),
        field('Имя', nm), h('div', { style: 'height:10px' }),
        seg([{ v: 'm', t: 'Мужчина' }, { v: 'f', t: 'Женщина' }], pr.sex, (v) => { pr.sex = v; }),
        gcard(null, null, [rA, rH, rW, rG]),
        h('div', { class: 'sec-t', text: 'Активность в обычную неделю' }), opts(ACT, pr.act, (v) => { pr.act = v; }),
        paceBox,
        h('div', { class: 'msg', style: 'margin-top:14px', text: nOv === GOAL_KEYS.length ? 'Все цели на день у тебя свои — профиль на них не влияет. Вернуть рекомендованные можно в «Цели на день».'
          : nOv ? 'Цели на день пересчитаются по профилю. Свои значения (' + nOv + ') останутся как есть.' : 'Цели на день посчитаются по профилю сами.' }),
        h('button', { class: 'btn full', onclick: () => {
          if (!pr.sex) { toast('Выбери пол'); return; }
          S.profile = { name: nm.value.trim().slice(0, 30), sex: pr.sex, age: pr.age, h: pr.h, gw: pr.gw, start: S.profile.start || pr.w || 0, act: pr.act, pace: pr.pace };
          if (pr.wTouched && Math.abs(pr.w - (lw || 0)) >= 0.1) S.weights[tk()] = r1(pr.w);
          const changed = applyAutoGoals();
          save(); renderAll(); buzz('ok'); toast(changed ? 'Профиль сохранён, цели пересчитаны' : 'Профиль сохранён'); closeOrPop();
        } }, 'Сохранить'));
    }
  };
}

/* ---------- Экран «Цели на день»: каждое значение — авто или своё ----------
   Подкрутил значение кнопками — оно стало своим и больше не пересчитывается. «↺» возвращает авто. */
function viewGoals() {
  const ov = Object.assign({}, S.cfg.goalOv || {});
  const st = { waterOn: !S.cfg.waterOff, sleep: S.cfg.sleepGoal || 480 };
  const draft = (o) => ({ profile: S.profile, weights: S.weights, cfg: { goalOv: o || ov } });
  const calcNow = () => goalsFor(draft(), null, true);
  const autoOf = (k) => { const o2 = Object.assign({}, ov); delete o2[k]; return goalsFor(draft(o2), null, true)[k]; };
  const view = {
    render() {
      const R = {}, g0 = calcNow();
      const macroHost = h('div');
      const refresh = () => {
        const g = calcNow();
        GOAL_KEYS.forEach((k) => {
          const r = R[k]; if (!r) return;
          if (ov[k] == null) r.set(g[k]);
          r.note.innerHTML = '';
          if (ov[k] != null) {
            r.note.appendChild(h('button', { class: 'ov-btn', onclick: () => { delete ov[k]; buzz('l'); refresh(); } }, 'Рекомендовано: ' + r.fmt(autoOf(k)) + (r.unit ? ' ' + r.unit : '') + ' · ↺ Вернуть'));
          } else r.note.appendChild(h('span', { class: 'au', text: 'рекомендовано' }));
        });
        macroHost.innerHTML = ''; macroHost.appendChild(macroSplit(g));
        resetAll.classList.toggle('hide', !Object.keys(ov).length);
      };
      const row = (k, o) => {
        R[k] = stepRow(Object.assign({ fast: 4 }, o, { value: g0[k], onChange: (v) => { if (v === autoOf(k)) delete ov[k]; else ov[k] = v; refresh(); } }));
        return R[k];
      };
      row('kcal', { icon: '🎯', label: 'Цель', step: 50, min: 800, max: 6000, unit: 'ккал' });
      row('kMin', { icon: '↓', label: 'Не меньше', step: 50, min: 500, max: 6000, unit: 'ккал' });
      row('kMax', { icon: '↑', label: 'Не больше', step: 50, min: 800, max: 8000, unit: 'ккал' });
      row('pMin', { label: 'Белки от', step: 5, min: 0, max: 400, unit: 'г' });
      row('pMax', { label: 'Белки до', step: 5, min: 0, max: 400, unit: 'г' });
      row('fat', { label: 'Жиры', step: 5, min: 0, max: 300, unit: 'г' });
      row('carb', { label: 'Углеводы', step: 5, min: 0, max: 900, unit: 'г' });
      row('stMin', { label: 'Цель', sub: 'отметит привычку', step: 500, min: 0, max: 50000 });
      row('stMax', { label: 'Максимум', sub: 'конец полосы', step: 500, min: 0, max: 60000 });
      row('water', { label: 'В день', step: 250, min: 250, max: 6000, unit: 'мл' });
      // Норма сна — своя настройка (не из профиля): 5–12 ч шагом 30 минут
      R.sleep = stepRow({ label: 'Норма', sub: 'взрослым обычно 7–9 ч', step: 30, min: 300, max: 720, value: st.sleep, fmt: fmtDur, onChange: (v) => { st.sleep = v; } });
      R.water.style.display = st.waterOn ? '' : 'none';
      const wSw = h('button', { class: 'sw' + (st.waterOn ? ' on' : ''), 'aria-label': 'Показывать воду', onclick: () => { st.waterOn = !st.waterOn; wSw.classList.toggle('on', st.waterOn); R.water.style.display = st.waterOn ? '' : 'none'; buzz('l'); } });
      const waterRow = h('div', { class: 'srow' }, h('div', { class: 'sl' }, h('span', null, 'Показывать воду на главной')), wSw);
      const resetAll = h('button', { class: 'btn sec full', onclick: () => { Object.keys(ov).forEach((k) => delete ov[k]); buzz('m'); refresh(); toast('Все цели снова рекомендованные — не забудь сохранить'); } }, '↺ Вернуть все рекомендованные');

      // Шапка: откуда берутся авто-значения
      const pr = profNow(), ready = profileReady(pr), c = ready ? calcGoals(pr) : null;
      const top = ready
        ? h('div', { class: 'auto-hero' },
          h('span', { class: 'label', text: 'Рекомендовано по профилю' }),
          h('div', { class: 'big', style: 'margin:8px 0 4px' }, fmtN(c.kcal), h('small', { text: 'ккал' })),
          h('div', { class: 'mut', style: 'font-size:13px', text: 'Расход ≈ ' + fmtN(c.tdee) + ' ккал' + (c.mode === 'lose' ? ' · темп ' + fmtG(pr.pace || 0.5) + ' кг/нед' : '') + ' · пересчитывается при новом весе' }),
          h('button', { class: 'link-btn', style: 'color:var(--a2);margin-top:6px', onclick: () => Sheet.push(viewProfileEdit()) }, 'Изменить профиль →'))
        : h('div', { class: 'msg w', style: 'margin-top:0' }, 'Профиль не заполнен — рекомендации пока стандартные. ',
          h('button', { class: 'link-btn', style: 'color:inherit;margin:4px 0 0;padding:0', onclick: () => Sheet.push(viewProfileEdit()) }, 'Заполнить профиль →'));

      const node = h('div', null, sheetHead('Цели на день'),
        top,
        h('p', { class: 'mut', style: 'font-size:13px;margin:10px 2px 0', text: 'Значения рекомендованы по твоему профилю и пересчитываются сами. Можешь поменять любое кнопками − / + — оно станет твоим, а «↺ вернуть» снова возьмёт рекомендованное.' }),
        gcard('Калории', '🔥', [R.kcal, R.kMin, R.kMax]),
        gcard('Белки, жиры, углеводы', '🥩', [R.pMin, R.pMax, R.fat, R.carb, macroHost]),
        gcard('Шаги', '👟', [R.stMin, R.stMax]),
        gcard('Вода', '💧', [waterRow, R.water]),
        gcard('Сон', '😴', [R.sleep]),
        resetAll,
        h('button', { class: 'btn full', onclick: () => {
          S.cfg.goalOv = Object.assign({}, ov);
          S.cfg.waterOff = !st.waterOn;
          S.cfg.sleepGoal = st.sleep;
          save(); renderAll(); buzz('ok'); toast('Цели сохранены'); closeOrPop();
        } }, 'Сохранить'));
      refresh();
      return node;
    }
  };
  return view;
}

/* ---------- Профиль: карточка с целями + меню настроек (каждый пункт — своя шторка) ---------- */
const MI = {
  target: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12h.01',
  steps: 'M7 19c-1.7 0-3-1.6-3-3.5S5.3 11 7 11s3 2 3 4.5S8.7 19 7 19zM17 13c-1.7 0-3-1.6-3-3.5S15.3 5 17 5s3 2 3 4.5S18.7 13 17 13z',
  habits: 'M4 7l2 2 4-4M4 17l2 2 4-4M13 7h7M13 17h7',
  notes: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5',
  bell: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4',
  paint: 'M12 3a9 9 0 100 18c1.1 0 1.5-.9 1-1.8-.6-1-.1-2.2 1.2-2.2H17a4 4 0 004-4c0-5-4-10-9-10zM7.5 11h.01M10 7h.01M14.5 7h.01',
  data: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.5h.01'
};
function menuRow(ic, title, sub, onclick) {
  return h('button', { class: 'mrow', onclick: () => { buzz('l'); onclick(); } },
    h('span', { class: 'mic' }, icon(ic)),
    h('span', { class: 't' }, title, sub ? h('small', { text: sub }) : null),
    h('span', { class: 'chev' }, icon(IC.right)));
}
// После сохранения во вложенной шторке — вернуться к списку, иначе закрыть
function closeOrPop() { if (Sheet.stack.length > 1) Sheet.pop(); else Sheet.close(); }

function renderProfile() {
  const g = S.goals, pr = S.profile;
  $('profTitle').textContent = pr.name || 'Профиль';
  const gc = $('goalsCard'); gc.innerHTML = '';
  const kv = (k, v) => h('div', null, h('span', { text: k }), h('b', { text: v }));
  const who = [pr.sex ? (pr.sex === 'f' ? 'Женщина' : 'Мужчина') : '', pr.age ? pr.age + ' ' + plural(pr.age, 'год', 'года', 'лет') : '', pr.h ? pr.h + ' см' : ''].filter(Boolean).join(' · ');
  const lw = lastWeight();
  append(gc, [
    h('div', { class: 'phead' },
      h('div', { class: 'ava', text: (pr.name || '★').trim().charAt(0).toUpperCase() }),
      h('div', { class: 't' }, h('b', { text: pr.name || 'Мой профиль' }), h('small', { text: who || 'Профиль не заполнен' })),
      h('button', { class: 'btn sec', style: 'height:44px;padding:0 16px', onclick: () => Sheet.open(viewProfileEdit()) }, 'Изменить')),
    !profileReady(Object.assign({ w: lw }, pr)) ? h('div', { class: 'msg', style: 'margin:0 0 12px' }, 'Заполни профиль — тогда цели на день посчитаются сами.') : null,
    h('div', { class: 'kv' },
      kv('Калории в день', fmtN(g.kcal) + ' ккал'), kv('Коридор', fmtN(g.kMin) + '–' + fmtN(g.kMax)),
      kv('Белки', g.pMin + (g.pMax > g.pMin ? '–' + g.pMax : '') + ' г'), kv('Жиры / углеводы', g.fat + ' / ' + g.carb + ' г'),
      kv('Шаги', g.stMin ? stRange(g) : '—'), kv('Вода', g.water ? fmtG(g.water / 1000) + ' л' : '—'),
      kv('Вес сейчас', lw ? fmtG(lw) + ' кг' : '—'), kv('Цель по весу', pr.gw ? fmtG(pr.gw) + ' кг' : '—'),
      kv('Норма сна', fmtDur(S.cfg.sleepGoal || 480))),
    h('button', { class: 'goal-btn', onclick: () => { buzz('l'); Sheet.open(viewGoals()); } },
      h('span', { class: 'gb-ic' }, icon(MI.target)),
      h('span', { class: 't' }, 'Изменить цели на день', h('small', { text: !ovCount() ? 'Рекомендованные по профилю' : ovCount() === GOAL_KEYS.length ? 'Все значения свои' : 'Рекомендованные · своих: ' + ovCount() })),
      h('span', { class: 'chev' }, icon(IC.right)))
  ]);
  const m = $('menuCard'); m.innerHTML = '';
  const remOn = S.rem.filter((r) => r.on).length;
  const themeName = { glass: 'Liquid Glass', dark: 'Тёмная', light: 'Светлая' }[S.cfg.theme];
  append(m, [
    menuRow(MI.steps, 'Авто: шаги и сон', S.cfg.health.on ? 'Samsung Health · подключено' : 'Samsung Health · не подключено', () => Sheet.open(viewHealth())),
    menuRow(MI.habits, 'Привычки дня', S.habits.length + ' ' + plural(S.habits.length, 'привычка', 'привычки', 'привычек'), () => Sheet.open(viewHabits())),
    menuRow(MI.notes, 'Мои заметки', S.notes.length + ' ' + plural(S.notes.length, 'заметка', 'заметки', 'заметок'), () => Sheet.open(viewNotes())),
    menuRow(MI.bell, 'Напоминания', !S.cfg.notifOn ? 'Выключены' : remOn + ' ' + plural(remOn, 'включено', 'включено', 'включено'), () => Sheet.open(viewRems())),
    menuRow(MI.paint, 'Оформление', themeName, () => Sheet.open(viewLook())),
    menuRow(MI.data, 'Данные и резервная копия', 'Экспорт, импорт, перенос', () => Sheet.open(viewData())),
    menuRow(MI.info, 'О приложении', 'Источники, конфиденциальность', () => Sheet.open(viewAbout()))
  ]);
}

function viewHabits() {
  return {
    render() {
      const box = h('div', null, sheetHead('Привычки дня'),
        h('p', { class: 'mut', style: 'margin:0 0 6px;font-size:14px', text: 'Чек-лист на экране «Сегодня». Нажми, чтобы изменить.' }));
      S.habits.forEach((x) => box.appendChild(h('div', { class: 'li' },
        h('div', { class: 't', onclick: () => Sheet.push(viewHabit(x)) }, x.t, h('small', { text: x.auto === 'weight' ? 'Отмечается сама, когда записан вес' : x.auto === 'steps' ? 'Отмечается сама, когда шаги по цели' : 'Отмечаю сам' })),
        h('button', { class: 'icon-btn', 'aria-label': 'Изменить', onclick: () => Sheet.push(viewHabit(x)) }, icon(IC.edit)))));
      box.appendChild(h('button', { class: 'add-line', onclick: () => Sheet.push(viewHabit(null)) }, '+ Добавить привычку'));
      return box;
    }
  };
}
// «Мои заметки» — всё в одном месте: свои заметки (не по дням) и ниже заметки дня за прошлые дни
function viewNotes() {
  const st = { all: false };
  return {
    render() {
      const box = h('div', null, sheetHead('Мои заметки'),
        h('button', { class: 'btn full', style: 'margin-top:0', onclick: () => Sheet.push(viewNote(null)) }, '+ Новая заметка'));
      if (!S.notes.length) box.appendChild(h('div', { class: 'empty', text: 'Здесь можно держать то, что не привязано к дню: план, правила, списки, мысли.' }));
      const grid = h('div', { class: 'notes-grid' });
      S.notes.forEach((x) => {
        const body = x.text.replace(/^\s*[-•*]\s+/gm, '• ');
        grid.appendChild(h('button', { class: 'note-card', onclick: () => { buzz('l'); Sheet.push(viewNote(x)); } },
          x.title ? h('b', { text: x.title }) : null,
          body ? h('span', { text: body }) : null));
      });
      box.appendChild(grid);
      // Заметки дня: последние сверху, нажатие открывает этот день
      const dks = Object.keys(S.days).filter((k) => S.days[k].note && S.days[k].note.trim()).sort().reverse();
      if (dks.length) {
        box.appendChild(h('div', { class: 'sec-t', text: 'Заметки по дням' }));
        (st.all ? dks : dks.slice(0, 15)).forEach((k) => box.appendChild(h('button', { class: 'dnote-li', onclick: () => { buzz('l'); setDate(k); go(0); Sheet.close(); } },
          h('small', { text: (k === tk() ? 'Сегодня' : fmtLong(k)) + ', ' + WD[parse(k).getDay()] }),
          h('span', { text: S.days[k].note.trim() }))));
        if (!st.all && dks.length > 15) box.appendChild(h('button', { class: 'btn sec full', onclick: () => { st.all = true; Sheet.show(); } }, 'Показать все (' + dks.length + ')'));
      }
      return box;
    }
  };
}
function viewRems() {
  const view = {
    render() {
      const master = h('button', { class: 'sw' + (S.cfg.notifOn ? ' on' : ''), 'aria-label': 'Напоминания', onclick: () => { S.cfg.notifOn = !S.cfg.notifOn; save(); buzz('l'); renderProfile(); setupNotif(true); Sheet.show(); } });
      const rows = h('div', { style: S.cfg.notifOn ? '' : 'opacity:.45' });
      S.rem.forEach((r) => {
        const t = timeBtn(r.time, r.title, (v) => { r.time = v; save(); setupNotif(false); });
        const sw = h('button', { class: 'sw' + (r.on ? ' on' : ''), 'aria-label': 'Включить', onclick: () => { r.on = !r.on; sw.classList.toggle('on', r.on); save(); buzz('l'); renderProfile(); setupNotif(true); } });
        rows.appendChild(h('div', { class: 'li' }, t, h('div', { class: 't', onclick: () => Sheet.push(viewRem(r)) }, r.title, h('small', { text: r.body })), sw));
      });
      // напоминание о серии — отдельной строкой
      const stT = timeBtn(S.cfg.streakTime, 'Не потеряй серию', (v) => { S.cfg.streakTime = v; save(); scheduleStreakRem(); });
      const stSw = h('button', { class: 'sw' + (S.cfg.streakRem ? ' on' : ''), 'aria-label': 'Напоминание о серии', onclick: () => { S.cfg.streakRem = !S.cfg.streakRem; stSw.classList.toggle('on', S.cfg.streakRem); save(); buzz('l'); setupNotif(true); } });
      const streakRow = h('div', { style: S.cfg.notifOn ? '' : 'opacity:.45' }, h('div', { class: 'sec-t', text: 'Серия' }),
        h('div', { class: 'li' }, stT, h('div', { class: 't' }, 'Не потеряй серию 🔥', h('small', { text: 'Только если за день ещё ничего не записано' })), stSw));
      const node = h('div', null, sheetHead('Напоминания', master), rows,
        h('button', { class: 'add-line', onclick: () => Sheet.push(viewRem(null)) }, '+ Добавить напоминание'),
        streakRow,
        h('div', { id: 'nMsg' }));
      setTimeout(renderNMsg, 0);
      return node;
    }
  };
  return view;
}
function viewLook() {
  return {
    render() {
      const tips = h('button', { class: 'sw' + (S.cfg.tipsOn !== false ? ' on' : ''), 'aria-label': 'Советы', onclick: () => { S.cfg.tipsOn = S.cfg.tipsOn === false; tips.classList.toggle('on', S.cfg.tipsOn); save(); buzz('l'); renderAll(); } });
      const live = h('button', { class: 'sw' + (S.cfg.bgLive !== false ? ' on' : ''), 'aria-label': 'Живой фон', onclick: () => { S.cfg.bgLive = S.cfg.bgLive === false; live.classList.toggle('on', S.cfg.bgLive !== false); save(); buzz('l'); applyTheme(); } });
      const glassOpts = S.cfg.theme === 'glass' ? h('div', null,
        h('div', { class: 'sec-t', text: 'Фон Liquid Glass' }),
        h('div', { class: 'chk-line' }, h('span', { style: 'font-weight:600', text: 'Живой фон (движение)' }), live),
        h('div', { class: 'btns', style: 'margin-top:4px' },
          h('button', { class: 'btn sec', onclick: () => { $('bgFile').value = ''; $('bgFile').click(); } }, 'Своё фото'),
          h('button', { class: 'btn sec', onclick: resetBg }, 'Стандартные'))) : null;
      return h('div', null, sheetHead('Оформление'),
        seg([{ v: 'glass', t: 'Liquid Glass' }, { v: 'dark', t: 'Тёмная' }, { v: 'light', t: 'Светлая' }], S.cfg.theme, (v) => { S.cfg.theme = v; save(); applyTheme(); renderProfile(); Sheet.show(); }, 'seg3'),
        glassOpts,
        h('div', { class: 'sec-t', text: 'Подсказки' }),
        h('div', { class: 'chk-line' }, h('span', null, h('b', { style: 'font-weight:600', text: 'Советы в «Прогрессе»' }), h('small', { class: 'mut', style: 'display:block;font-size:12.5px', text: 'Короткая строка с 💡 под графиками' })), tips));
    }
  };
}
function prevImport() { try { return localStorage.getItem(KEY + '_prev'); } catch (e) { return null; } }
function viewData() {
  return {
    render() {
      const ta = h('textarea', { class: 'in', placeholder: 'Вставь сюда текст копии из старой версии' });
      return h('div', null, sheetHead('Данные и резервная копия'),
        h('p', { class: 'mut', style: 'margin:0;font-size:14px', text: 'Данные хранятся только в телефоне. «Экспорт» сохраняет файл в «Документы/MoyPlan» и предлагает отправить его, например, себе в Telegram или на Google Диск. «Импорт» восстанавливает данные из такого файла.' }),
        h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: doExport }, 'Экспорт'), h('button', { class: 'btn sec', onclick: () => { $('imFile').value = ''; $('imFile').click(); } }, 'Импорт')),
        h('div', { id: 'bm' }),
        h('div', { class: 'sec-t', text: 'Статистика' }),
        h('div', { class: 'kv' },
          h('div', null, h('span', { text: 'Дней с записями' }), h('b', { text: String(Object.keys(S.food).filter((k) => (S.food[k] || []).length).length) })),
          h('div', null, h('span', { text: 'Записей веса' }), h('b', { text: String(Object.keys(S.weights).length) })),
          h('div', null, h('span', { text: 'Мои продукты' }), h('b', { text: String(Object.keys(S.products).length) })),
          h('div', null, h('span', { text: 'Избранное / блюда' }), h('b', { text: S.favs.length + ' / ' + S.dishes.length }))),
        h('details', null, h('summary', { text: 'Перенести из старой версии (текст копии)' }), ta,
          h('button', { class: 'btn sec full', onclick: () => importText(ta.value) }, 'Импорт из текста')),
        prevImport() ? h('button', { class: 'btn danger-btn full', style: 'margin-top:14px', onclick: () => {
          if (!window.confirm('Вернуть данные, какими они были до последнего импорта? Всё, что добавлено после импорта, пропадёт.')) return;
          try { S = normalize(JSON.parse(prevImport())); save(); flushSave(); applyTheme(); renderAll(); setupNotif(false); toast('Вернул данные как было до импорта'); Sheet.close(); }
          catch (e) { toast('Не получилось: снимок повреждён'); }
        } }, 'Вернуть данные до последнего импорта') : null);
    }
  };
}
function viewAbout() {
  return {
    kind: 'about',
    render() {
      return h('div', null, sheetHead('О приложении'),
        h('div', { class: 'about-logo' }, h('img', { src: 'img/icon.png', alt: '' }), h('div', null, h('b', { text: 'Мой план' }), h('small', { text: $('ver').textContent }))),
        updateBlock(),
        h('p', { class: 'mut', style: 'font-size:14px', text: 'Личный трекер питания, веса и привычек. Без рекламы, без аккаунтов: все данные лежат только в этом телефоне.' }),
        h('div', { class: 'sec-t', text: 'Источники' }),
        h('ul', { class: 'credits nice' }, CREDITS.map((c) => h('li', null, c[0] + ': ', h('a', { href: c[2], onclick: (e) => { e.preventDefault(); openExternal(c[2]); } }, c[1])))),
        h('p', { class: 'credits', text: 'Фото: Pexels (Pexels License). Продукты по штрихкоду и поиск в интернете: Open Food Facts (ODbL). Встроенная база: средние значения из справочников. Шрифты Unbounded и Manrope (SIL OFL).' }),
        h('div', { class: 'sec-t', text: 'Конфиденциальность' }),
        h('p', { class: 'mut', style: 'font-size:14px', text: 'Шаги, сон и вес из Health Connect только читаются и показываются здесь. В интернет уходит лишь текст поиска продукта или штрихкод — в открытую базу Open Food Facts.' }));
    }
  };
}

function viewHabit(x) {
  const st = { auto: x ? x.auto : '' };
  return {
    render() {
      const t = txtIn(x ? x.t : '', 'Например, 2 литра воды');
      return h('div', null, sheetHead(x ? 'Привычка' : 'Новая привычка'),
        field('Название', t),
        h('div', { class: 'sec-t', text: 'Как отмечать' }),
        opts([{ v: '', t: 'Сам, нажатием' }, { v: 'weight', t: 'Автоматически', s: 'Когда за день записан вес' }, { v: 'steps', t: 'Автоматически', s: 'Когда шаги дошли до цели' }], st.auto, (v) => { st.auto = v; }),
        h('button', { class: 'btn full', onclick: () => {
          const name = t.value.trim(); if (!name) { toast('Напиши название'); t.focus(); return; }
          if (x) { x.t = name; x.auto = st.auto; } else S.habits.push({ id: 'h' + uid(), t: name, auto: st.auto });
          save(); renderAll(); closeOrPop(); buzz('m');
        } }, 'Сохранить'),
        x ? h('button', { class: 'btn danger-btn full', onclick: () => {
          if (!window.confirm('Удалить привычку «' + x.t + '»? Отметки прошлых дней по ней пропадут из счёта.')) return;
          S.habits = S.habits.filter((y) => y !== x); save(); renderAll(); closeOrPop();
        } }, 'Удалить') : null,
        x ? h('div', { class: 'btns' },
          h('button', { class: 'btn sec', onclick: () => moveItem(S.habits, x, -1) }, '↑ Выше'),
          h('button', { class: 'btn sec', onclick: () => moveItem(S.habits, x, 1) }, '↓ Ниже')) : null);
    }
  };
}
function moveItem(arr, x, d) {
  const i = arr.indexOf(x), j = i + d;
  if (i < 0 || j < 0 || j >= arr.length) return;
  arr.splice(i, 1); arr.splice(j, 0, x); save(); renderAll(); buzz('l'); toast('Порядок изменён');
}
function viewNote(x) {
  return {
    render() {
      const t = txtIn(x ? x.title : '', 'Заголовок (можно без него)');
      const tx = h('textarea', { class: 'in note', placeholder: 'Пиши что угодно. Строки, начинающиеся с «- », станут списком.' });
      tx.value = x ? x.text : '';
      if (!x) setTimeout(() => tx.focus(), 300);
      return h('div', null, sheetHead(x ? 'Заметка' : 'Новая заметка'),
        t, h('div', { style: 'height:10px' }), tx,
        h('button', { class: 'btn full', onclick: () => {
          const title = t.value.trim(), text = tx.value.trim();
          if (!title && !text) { toast('Заметка пустая'); return; }
          if (x) Object.assign(x, { title: title, text: text }); else S.notes.unshift({ id: 'n' + uid(), title: title, text: text });
          save(); renderAll(); closeOrPop(); buzz('m');
        } }, 'Сохранить'),
        x ? h('button', { class: 'btn danger-btn full', onclick: () => {
          if (!window.confirm('Удалить заметку «' + (x.title || 'без названия') + '»?')) return;
          S.notes = S.notes.filter((y) => y !== x); save(); renderAll(); closeOrPop();
        } }, 'Удалить') : null,
        x ? h('div', { class: 'btns' }, h('button', { class: 'btn sec', onclick: () => moveItem(S.notes, x, -1) }, '↑ Выше'), h('button', { class: 'btn sec', onclick: () => moveItem(S.notes, x, 1) }, '↓ Ниже')) : null);
    }
  };
}
function viewRem(x) {
  const st = { go: x ? x.go : 'today', time: x ? x.time : '09:00' };
  return {
    render() {
      const t = txtIn(x ? x.title : '', 'Заголовок'), b = txtIn(x ? x.body : '', 'Текст под заголовком');
      const tm = timeWheels(st.time, (v) => { st.time = v; });
      return h('div', null, sheetHead(x ? 'Напоминание' : 'Новое напоминание'),
        h('div', { class: 'form' }, field('Заголовок', t, 'full'), field('Текст', b, 'full'), field('Время', tm, 'full')),
        h('div', { class: 'sec-t', text: 'Что открыть по нажатию' }),
        seg(GO, st.go, (v) => { st.go = v; }, 'seg3'),
        h('button', { class: 'btn full', onclick: () => {
          const title = t.value.trim(); if (!title) { toast('Напиши заголовок'); t.focus(); return; }
          if (!validTime(st.time)) { toast('Укажи время'); return; }
          if (x) Object.assign(x, { title: title, body: b.value.trim(), time: st.time, go: st.go });
          else S.rem.push({ id: 'r' + uid(), on: true, title: title, body: b.value.trim(), time: st.time, go: st.go });
          save(); renderProfile(); setupNotif(true); closeOrPop(); buzz('m');
        } }, 'Сохранить'),
        x ? h('button', { class: 'btn danger-btn full', onclick: () => { S.rem = S.rem.filter((y) => y !== x); save(); renderProfile(); setupNotif(false); closeOrPop(); } }, 'Удалить') : null);
    }
  };
}

/* =================== Health Connect (Samsung Health и др.) =================== */
let hcState = { avail: null, reason: '', busy: false, err: '', sleepOk: null };
function healthBody() {
  const out = [];
  if (!P.Health) { out.push(h('div', { class: 'mut', style: 'font-size:14px', text: 'Подключение работает в приложении на телефоне.' })); return out; }
  if (S.cfg.health.on) {
    const last = S.cfg.health.last ? new Date(S.cfg.health.last) : null;
    out.push(h('div', { class: 'msg', style: 'margin-top:0' }, 'Подключено через Health Connect' + (last ? '. Обновлено ' + (dk(last) === tk() ? '' : fmtD(dk(last)) + ' ') + pad(last.getHours()) + ':' + pad(last.getMinutes()) : '') + '.'));
    if (hcState.err) out.push(h('div', { class: 'msg w', text: hcState.err }));
    out.push(h('div', { class: 'btns' },
      h('button', { class: 'btn', disabled: hcState.busy, onclick: () => hcSync(true) }, hcState.busy ? 'Обновляю…' : 'Обновить'),
      h('button', { class: 'btn sec', onclick: () => P.Health.openHealthConnectSettings().catch(() => {}) }, 'Разрешения')));
    if (hcState.sleepOk === false) out.push(h('div', { class: 'msg w' }, 'Нет доступа ко сну — поэтому сон не подтягивается.', h('button', { class: 'btn sec full', style: 'margin-top:10px;height:46px', onclick: hcAllowSleep }, 'Разрешить сон')));
    out.push(h('p', { class: 'mut', style: 'font-size:13px', text: 'Шаги и сон за последние 2 недели обновляются сами при каждом открытии приложения. Вес с умных весов добавляется в дни, где ты не записал его вручную.' }));
    out.push(h('button', { class: 'link-btn', style: 'color:var(--mut)', onclick: () => {
      if (!window.confirm('Отключить Health Connect? Уже загруженные шаги и сон останутся.')) return;
      S.cfg.health.on = false; save(); renderAll(); renderHealthCard();
    } }, 'Отключить'));
    return out;
  }
  out.push(
    h('div', { class: 'mut', style: 'font-size:14px' }, 'Шаги, сон (и вес с умных весов) будут подтягиваться сами. Samsung Health передаёт их через Health Connect — это встроенный в Android «склад» данных о здоровье.'),
    h('ol', { class: 'num', style: 'margin-top:10px' },
      h('li', { text: 'Samsung Health → ☰ / ⋮ → Настройки → Health Connect → разреши передачу шагов, сна и веса.' }),
      h('li', { text: 'Здесь нажми «Подключить» и разреши «Мой план» читать шаги, сон и вес.' })),
    hcState.avail === false ? h('div', { class: 'msg w' }, 'Health Connect не найден на телефоне. На Android 13 и старше его нужно установить из Google Play.', h('button', { class: 'btn sec full', onclick: () => openExternal('https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata') }, 'Открыть Google Play')) : null,
    hcState.err ? h('div', { class: 'msg w', text: hcState.err }) : null,
    h('button', { class: 'btn full', onclick: hcConnect }, 'Подключить'));
  return out;
}
function viewHealth() { return { kind: 'health', render: () => h('div', null, sheetHead('Авто: шаги и сон'), healthBody()) }; }
// Обновить всё, где показывается состояние Health Connect
function renderHealthCard() {
  renderProfile();
  const t = Sheet.top();
  if (t && t.kind === 'health') Sheet.show();
}
async function hcConnect() {
  const H = P.Health; if (!H) return;
  hcState.err = '';
  try {
    const av = await H.isAvailable();
    hcState.avail = !!av.available; hcState.reason = av.reason || '';
    if (!av.available) { renderHealthCard(); return; }
    const r = await H.requestAuthorization({ read: HC_READ, write: [] });
    if (!r || !r.readAuthorized || r.readAuthorized.indexOf('steps') < 0) {
      hcState.err = 'Доступ к шагам не выдан. Нажми «Подключить» ещё раз и разреши чтение шагов.';
      renderHealthCard(); return;
    }
    hcState.sleepOk = r.readAuthorized.indexOf('sleep') >= 0;
    S.cfg.health.on = true; save();
    toast('Health Connect подключён');
    await hcSync(true);
  } catch (e) {
    hcState.err = 'Не получилось: ' + ((e && e.message) || e);
    renderHealthCard();
  }
}
// Подключились раньше, когда сна ещё не было: попросить только недостающее разрешение
async function hcAllowSleep(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const H = P.Health; if (!H) return;
  try {
    const r = await H.requestAuthorization({ read: HC_READ, write: [] });
    hcState.sleepOk = !!(r && r.readAuthorized && r.readAuthorized.indexOf('sleep') >= 0);
    if (!hcState.sleepOk) { toast('Доступ ко сну не выдан'); renderAll(); renderHealthCard(); return; }
    await hcSync(true);
  } catch (err) { toast('Не получилось: ' + ((err && err.message) || err)); }
}
// Плагин мог бы «зависнуть» навсегда — ограничиваем время ожидания
function withTimeout(pr, ms) { return Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('Health Connect не ответил')), ms))]); }
let hcAgain = false;
async function hcSync(manual) {
  const H = P.Health;
  if (!H || !S.cfg.health.on) return;
  if (hcState.busy) { if (manual) hcAgain = true; return; } // повторим сразу после текущей синхронизации
  hcState.busy = true; if (manual) renderHealthCard();
  let changed = false;
  try {
    const start = parse(shift(tk(), -13));
    const r = await withTimeout(H.queryAggregated({ dataType: 'steps', startDate: start.toISOString(), endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' }), 20000);
    (r && r.samples || []).forEach((s) => {
      const k = dk(new Date(s.startDate)), v = Math.round(s.value || 0), d = day(k);
      // число из Samsung Health запоминаем всегда — чтобы после ручной правки можно было к нему вернуться
      if (d.hc !== v) { d.hc = v; changed = true; }
      // своё (ручное) число остаётся, пока Samsung Health не покажет больше
      if ((d.src !== 'manual' || v > (+d.st || 0)) && (d.st !== String(v) || d.src !== 'hc')) {
        watchPerfect(k, () => { d.st = String(v); d.src = 'hc'; });
        changed = true;
      }
    });
    try {
      const wr = await withTimeout(H.readSamples({ dataType: 'weight', startDate: parse(shift(tk(), -30)).toISOString(), endDate: new Date().toISOString(), limit: 300 }), 20000);
      (wr && wr.samples || []).forEach((s) => {
        const k = dk(new Date(s.startDate)), v = +s.value;
        if (!S.weights[k] && !S.cfg.health.skipW[k] && v >= 30 && v <= 300) { watchPerfect(k, () => { S.weights[k] = r1(v); }); changed = true; }
      });
    } catch (e) {}
    if (await hcSleep(H)) changed = true;
    S.cfg.health.last = Date.now(); hcState.err = '';
    save();
    if (changed) renderAll();
    if (manual) { buzz('ok'); toast(changed ? 'Данные обновлены' : 'Новых данных нет'); }
  } catch (e) {
    hcState.err = 'Не удалось прочитать шаги: ' + ((e && e.message) || e) + '. Проверь разрешения.';
  } finally {
    hcState.busy = false;
  }
  renderHealthCard();
  if (hcAgain) { hcAgain = false; hcSync(true); }
}
const HC_READ = ['steps', 'weight', 'sleep'];
const hhmm = (d) => pad(d.getHours()) + ':' + pad(d.getMinutes());
function sameSleep(a, b) {
  if (!a || !b || a.m !== b.m || a.b !== b.b || a.e !== b.e) return false;
  const x = a.st || {}, y = b.st || {};
  return SLEEP_ST.every((k) => (x[k] || 0) === (y[k] || 0));
}
// Сон из Health Connect за 2 недели. Сессия относится ко дню, когда проснулся.
// Минуты сна — сумма стадий без пробуждений (если стадий нет — вся сессия). Несколько сессий за день (дневной сон) складываются,
// время «лёг → встал» берётся у самой длинной. Своё (ручное) значение не трогаем, только запоминаем авто рядом.
async function hcSleep(H) {
  try {
    const a = await withTimeout(H.checkAuthorization({ read: ['sleep'], write: [] }), 10000);
    hcState.sleepOk = !!(a && a.readAuthorized && a.readAuthorized.indexOf('sleep') >= 0);
  } catch (e) { hcState.sleepOk = null; } // проверить не вышло — пробуем прочитать
  if (hcState.sleepOk === false) return false;
  let r;
  try {
    r = await withTimeout(H.readSamples({ dataType: 'sleep', startDate: parse(shift(tk(), -14)).toISOString(), endDate: new Date().toISOString(), limit: 300 }), 20000);
    hcState.sleepOk = true;
  } catch (e) { hcState.sleepOk = false; return false; }
  const by = {}, MAP = { deep: 'd', light: 'l', rem: 'r', asleep: 's', awake: 'w', inBed: 'w' };
  (r && r.samples || []).forEach((smp) => {
    const st = new Date(smp.startDate), en = new Date(smp.endDate);
    if (!(en > st)) return;
    const k = dk(en), g = by[k] || (by[k] = { m: 0, len: 0, main: null, st: {}, stages: false });
    let asleep = (en - st) / 60000;
    if (smp.stages && smp.stages.length) {
      let sum = 0;
      smp.stages.forEach((x) => { const key = MAP[x.stage], m = +x.durationMinutes || 0; if (!key || !(m > 0)) return; g.stages = true; g.st[key] = (g.st[key] || 0) + m; if (key !== 'w') sum += m; });
      if (sum > 0) asleep = sum;
    }
    g.m += asleep;
    if (asleep > g.len) { g.len = asleep; g.main = [st, en]; }
  });
  let changed = false;
  Object.keys(by).forEach((k) => {
    const g = by[k];
    const rec = normSleepRec({ m: g.m, b: hhmm(g.main[0]), e: hhmm(g.main[1]), st: g.stages ? g.st : null });
    if (!rec || rec.m < 10) return;
    const cur = S.sleep[k];
    if (cur && sameSleep(cur.hc, rec)) return;
    if (cur && cur.src === 'manual') cur.hc = rec;
    else S.sleep[k] = Object.assign({ src: 'hc', hc: rec }, rec);
    changed = true;
  });
  return changed;
}

/* =================== Уведомления =================== */
let notifBusy = Promise.resolve(), lastNMsg = null;
function setupNotif(userAction) {
  notifBusy = notifBusy.then(() => doSetupNotif(userAction)).then(() => scheduleStreakRem()).catch((e) => nMsg('Не удалось настроить напоминания: ' + ((e && e.message) || e), true));
  return notifBusy;
}
function nMsg(t, warn, btn) { lastNMsg = t ? { t: t, warn: warn, btn: btn } : null; renderNMsg(); }
function renderNMsg() {
  const el = $('nMsg'); if (!el) return;
  el.innerHTML = '';
  if (!lastNMsg) return;
  el.appendChild(h('div', { class: 'msg' + (lastNMsg.warn ? ' w' : ''), text: lastNMsg.t }));
  if (lastNMsg.btn) el.appendChild(h('button', { class: 'btn sec full', onclick: lastNMsg.btn.fn }, lastNMsg.btn.text));
}
async function doSetupNotif(userAction) {
  const LN = P.LocalNotifications;
  if (!LN) { nMsg(NATIVE ? '' : 'Напоминания работают в приложении на телефоне.'); return; }
  try { await LN.createChannel({ id: 'daily', name: 'Напоминания', description: 'Ежедневные напоминания', importance: 4, visibility: 1, vibration: true }); } catch (e) {}
  const ids = [1, 2, 3]; for (let i = 0; i < 40; i++) ids.push(100 + i);
  await LN.cancel({ notifications: ids.map((id) => ({ id: id })) }).catch(() => {});
  const active = S.rem.map((r, i) => ({ r: r, id: 100 + i })).filter((x) => x.r.on && validTime(x.r.time)).slice(0, 40);
  if (!S.cfg.notifOn || !active.length) { nMsg(''); return; }
  let perm = await LN.checkPermissions();
  if (perm.display !== 'granted' && (userAction || !S.cfg.asked)) { S.cfg.asked = true; save(); perm = await LN.requestPermissions(); }
  if (perm.display !== 'granted') {
    nMsg('Android запретил уведомления. Разреши их: Настройки → Приложения → Мой план → Уведомления.', true, { text: 'Попробовать ещё раз', fn: () => setupNotif(true) });
    return;
  }
  await LN.schedule({
    notifications: active.map((x) => {
      const hm = x.r.time.split(':');
      return { id: x.id, title: x.r.title, body: x.r.body || ' ', channelId: 'daily', smallIcon: 'ic_stat_plan', iconColor: '#FF4F5E', extra: { go: x.r.go }, schedule: { on: { hour: +hm[0], minute: +hm[1] }, allowWhileIdle: true } };
    })
  });
  let exact = null;
  try { exact = await LN.checkExactNotificationSetting(); } catch (e) {}
  if (exact && exact.exact_alarm && exact.exact_alarm !== 'granted') {
    nMsg('Напоминания включены. Android может присылать их с опозданием на несколько минут. Чтобы приходили минута в минуту, разреши «Будильники и напоминания».', false,
      { text: 'Разрешить точное время', fn: () => LN.changeExactNotificationSetting().then(() => setupNotif(false)).catch(() => {}) });
  } else nMsg('Напоминания включены: ' + active.length + '.');
}
function handleNotifTap(g) {
  setDate(tk());
  if (g === 'weight') { go(0); setTimeout(() => Sheet.open(viewWeight()), 250); }
  else if (g === 'food') go(1);
  else go(0);
}

/* =================== Резервная копия =================== */
function bm(t, warn) { const el = $('bm'); if (!el) { toast(t); return; } el.innerHTML = ''; el.appendChild(h('div', { class: 'msg' + (warn ? ' w' : ''), text: t })); }
async function doExport() {
  const json = JSON.stringify(Object.assign({}, S, { exportedAt: new Date().toISOString() })), name = 'moy-plan-' + tk() + '.json';
  if (P.Filesystem && P.Share) {
    let where = '';
    try { await P.Filesystem.writeFile({ path: 'MoyPlan/' + name, data: json, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true }); where = 'Файл сохранён: Документы/MoyPlan/' + name + '. '; } catch (e) {}
    try {
      const r = await P.Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      bm(where + 'Отправь копию туда, где она не потеряется: себе в Telegram, на почту или Google Диск.');
      buzz('ok');
      await P.Share.share({ title: 'Резервная копия «Мой план»', files: [r.uri], dialogTitle: 'Куда сохранить копию?' });
    } catch (e) {
      const m = (e && e.message) || String(e);
      if (/cancel/i.test(m)) return; // пользователь просто закрыл «Поделиться»
      if (where) bm(where); else bm('Не получилось сохранить файл: ' + m, true);
    }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  bm('Файл скачан: ' + name);
}
function importText(txt) {
  let p;
  try { p = JSON.parse(String(txt).trim()); } catch (e) { p = null; }
  if (!isObj(p) || !['days', 'weights', 'waist', 'food', 'saved', 'goals'].some((k) => isObj(p[k]))) {
    bm('Не получилось: это не копия «Мой план». Нужен файл или текст копии целиком.', true); return false;
  }
  const nw = Object.keys(p.weights || {}).length;
  const nd = (isObj(p.food) ? Object.keys(p.food).filter((k) => Array.isArray(p.food[k]) && p.food[k].length).length : 0) || Object.keys(p.days || {}).length;
  const cw = Object.keys(S.weights).length, cd = Object.keys(S.food).filter((k) => (S.food[k] || []).length).length;
  const when = p.exportedAt ? new Date(p.exportedAt) : (p.ts ? new Date(p.ts) : null);
  const whenTxt = when && !isNaN(when) ? 'Копия от ' + when.getDate() + ' ' + MON[when.getMonth()] + ' ' + when.getFullYear() + '.\n' : '';
  const old = !(typeof p.v === 'number' && p.v >= 2);
  if (!window.confirm('Заменить ' + (old ? 'записи' : 'все данные') + ' копией?\n' + whenTxt +
    'В копии: ' + nd + ' ' + plural(nd, 'день', 'дня', 'дней') + ', ' + nw + ' ' + plural(nw, 'запись', 'записи', 'записей') + ' веса.\n' +
    'Сейчас в приложении: ' + cd + ' ' + plural(cd, 'день', 'дня', 'дней') + ' с едой, ' + cw + ' ' + plural(cw, 'запись', 'записи', 'записей') + ' веса.' +
    (old ? '\nКопия из старой версии: твои цели, привычки и напоминания останутся как есть.' : ''))) return false;
  const n = normalize(p);
  // Снимок текущих данных — чтобы импорт можно было отменить
  const prevRaw = JSON.stringify(S);
  try { localStorage.setItem(KEY + '_prev', prevRaw); } catch (e) {}
  if (P.Preferences) P.Preferences.set({ key: KEY + '_prev', value: prevRaw }).catch(() => {});
  if (old && S.onb) {
    ['days', 'weights', 'waist', 'food'].forEach((k) => { S[k] = n[k]; });
    Object.assign(S.products, n.products);
    if (!S.notes.some((x) => x.id === 'n0')) S.notes.unshift(n.notes[0]);
  } else S = n;
  S.onb = true;
  save(); applyTheme(); renderAll(); setupNotif(false);
  bm('Готово, данные восстановлены.'); buzz('ok');
  toast('Данные из копии загружены', () => {
    S = normalize(JSON.parse(prevRaw)); save(); flushSave(); applyTheme(); renderAll(); setupNotif(false); toast('Вернул данные как было');
  });
  return true;
}

/* =================== Первый запуск =================== */
let onbBack = null;
function onboarding() {
  const box = $('onb');
  const pr = { name: '', sex: '', age: '', h: '', w: '', gw: '', act: 1.375, pace: 0.5 };
  let step = 0;
  onbBack = () => { if (step > 0) { step--; draw(); } else if (P.App) P.App.minimizeApp(); };
  function dots() { const d = h('div', { class: 'dots' }); for (let i = 0; i < 3; i++) d.appendChild(h('i', { class: i < step ? 'on' : '' })); return d; }
  function finish(skip) {
    if (!skip) {
      S.profile = { name: pr.name, sex: pr.sex, age: pr.age, h: pr.h, gw: pr.gw, start: pr.w, act: pr.act, pace: pr.pace };
      S.cfg.goalOv = {};
      if (pr.w) S.weights[tk()] = r1(pr.w);
    }
    S.onb = true; save();
    box.classList.add('hide'); box.innerHTML = '';
    renderAll(); setupNotif(false);
    if (!skip) toast('Готово! План настроен под тебя');
  }
  function draw() {
    box.innerHTML = '';
    const inn = h('div', { class: 'onb-in' });
    if (step === 0) {
      append(inn, [
        h('div', { class: 'onb-hero', style: 'background-image:url(img/hero-today.webp)' }),
        h('h1', { text: 'Мой план' }),
        h('p', { text: 'Калории и БЖУ, шаги и сон (авто из Samsung Health), вес, вода и привычки — в одном месте. Настроим цели за минуту.' }),
        h('div', { class: 'onb-foot' },
          h('button', { class: 'btn full', style: 'margin:0', onclick: () => { step = 1; draw(); } }, 'Настроить'),
          h('button', { class: 'btn sec full', style: 'margin:0', onclick: () => { $('imFile').click(); } }, 'Восстановить из копии'),
          h('button', { class: 'skip', onclick: () => finish(true) }, 'Пропустить, настрою потом'))
      ]);
    } else if (step === 1) {
      const nm = txtIn(pr.name, 'необязательно');
      // Разумные стартовые значения — их достаточно подкрутить кнопками, без клавиатуры
      if (!pr.age) pr.age = 30; if (!pr.h) pr.h = pr.sex === 'f' ? 165 : 178; if (!pr.w) pr.w = pr.sex === 'f' ? 70 : 85; if (!pr.gw) pr.gw = pr.w;
      const rA = stepRow({ label: 'Возраст', value: pr.age, step: 1, min: 12, max: 100, fmt: (v) => v + ' ' + plural(v, 'год', 'года', 'лет'), fast: 5, onChange: (v) => { pr.age = v; } });
      const rH = stepRow({ label: 'Рост', value: pr.h, step: 1, min: 120, max: 230, unit: 'см', fast: 5, onChange: (v) => { pr.h = v; } });
      const rGw = stepRow({ label: 'Желаемый вес', value: pr.gw, step: 0.5, min: 30, max: 300, unit: 'кг', fmt: fmtG, fast: 4, onChange: (v) => { pr.gw = v; } });
      const rW = stepRow({ label: 'Вес сейчас', value: pr.w, step: 0.1, min: 30, max: 300, unit: 'кг', fmt: fmtG, fast: 10, onChange: (v) => { if (pr.gw === pr.w) { rGw.set(v); pr.gw = rGw.get(); } pr.w = v; } });
      append(inn, [dots(), h('h1', { text: 'О себе' }), h('p', { text: 'Нужно, чтобы посчитать норму калорий. Подкрути кнопками − и + (можно удерживать). Всё хранится только в телефоне.' }),
        field('Как тебя зовут', nm), h('div', { style: 'height:10px' }),
        seg([{ v: 'm', t: 'Мужчина' }, { v: 'f', t: 'Женщина' }], pr.sex, (v) => { pr.sex = v; }),
        gcard(null, null, [rA, rH, rW, rGw]),
        h('div', { class: 'onb-foot' },
          h('button', { class: 'btn full', style: 'margin:0', onclick: () => {
            pr.name = nm.value.trim().slice(0, 30);
            if (!pr.sex) { toast('Выбери пол'); return; }
            step = 2; draw();
          } }, 'Дальше'),
          h('button', { class: 'skip', onclick: () => { step = 0; draw(); } }, 'Назад'))]);
    } else if (step === 2) {
      const lose = pr.gw < pr.w - 0.5;
      append(inn, [dots(), h('h1', { text: 'Активность' }), h('p', { text: 'Шаги и тренировки за обычную неделю.' }),
        opts(ACT, pr.act, (v) => { pr.act = v; }),
        lose ? h('div', { class: 'sec-t', text: 'Темп похудения' }) : null, lose ? opts(PACE, pr.pace, (v) => { pr.pace = v; }) : null,
        h('div', { class: 'onb-foot' },
          h('button', { class: 'btn full', style: 'margin:0', onclick: () => { step = 3; draw(); } }, 'Посчитать'),
          h('button', { class: 'skip', onclick: () => { step = 1; draw(); } }, 'Назад'))]);
    } else {
      const c = calcGoals(pr);
      append(inn, [dots(), h('h1', { text: 'Твой план' }),
        h('p', { text: c.mode === 'lose' ? 'Дефицит под темп ' + fmtG(pr.pace) + ' кг в неделю. Всё можно поменять в «Профиле».' : 'Цели под твой вес. Всё можно поменять в «Профиле».' }),
        h('div', { class: 'card lift', style: 'margin:0 0 12px' },
          h('span', { class: 'label', text: 'Калории в день' }),
          h('div', { class: 'big', style: 'margin:10px 0 6px' }, fmtN(c.kcal), h('small', { text: 'ккал' })),
          h('div', { class: 'mut', style: 'font-size:14px', text: 'Коридор ' + fmtN(c.kMin) + '–' + fmtN(c.kMax) + ' ккал · расход ≈ ' + fmtN(c.tdee) })),
        h('div', { class: 'kv' },
          h('div', null, h('span', { text: 'Белки' }), h('b', { text: c.pMin + '–' + c.pMax + ' г' })),
          h('div', null, h('span', { text: 'Жиры' }), h('b', { text: c.fat + ' г' })),
          h('div', null, h('span', { text: 'Углеводы' }), h('b', { text: c.carb + ' г' })),
          h('div', null, h('span', { text: 'Вода' }), h('b', { text: fmtG(c.water / 1000) + ' л' })),
          h('div', null, h('span', { text: 'Шаги' }), h('b', { text: '6–10 тыс.' })),
          h('div', null, h('span', { text: 'Цель по весу' }), h('b', { text: fmtG(pr.gw) + ' кг' }))),
        h('div', { class: 'onb-foot' },
          h('button', { class: 'btn full', style: 'margin:0', onclick: () => finish(false) }, 'Начать'),
          h('button', { class: 'skip', onclick: () => { step = 2; draw(); } }, 'Назад'))]);
    }
    box.appendChild(inn);
    box.scrollTop = 0;
  }
  box.classList.remove('hide');
  draw();
}

/* =================== Живой фон (тема Liquid Glass) =================== */
const BG_TAB = ['img/bg-today.webp', 'img/bg-food.webp', 'img/bg-weight.webp', 'img/bg-more.webp'];
const BG_KEY = 'plan_bg';
let customBg = null, bgShown = '';
function setBg() {
  const box = $('bgph'); if (!box) return;
  box.classList.toggle('live', S.cfg.bgLive !== false);
  if (S.cfg.theme !== 'glass') return;
  const url = customBg || BG_TAB[cur] || BG_TAB[0];
  if (url === bgShown) return;
  bgShown = url;
  const a = box.children[0], b = box.children[1];
  const next = a.classList.contains('on') ? b : a, prev = next === a ? b : a;
  // Сначала загрузить картинку, потом плавно проявить — без мигания
  const im = new Image();
  im.onload = im.onerror = () => {
    if (bgShown !== url) return;
    next.style.backgroundImage = 'url("' + url + '")';
    next.classList.add('on'); prev.classList.remove('on');
  };
  im.src = url;
}
// Своё фото: уменьшаем и сохраняем отдельным файлом в папке приложения (в хранилище — только путь).
// В браузере файлов нет — там картинка хранится как есть.
function bgUrl(stored) {
  if (!stored) return null;
  if (stored.startsWith('data:')) return stored;
  return (Cap && Cap.convertFileSrc ? Cap.convertFileSrc(stored) : stored) + '?v=' + (stored.length % 97);
}
function storeBg(val) {
  try { if (val) localStorage.setItem(BG_KEY, val); else localStorage.removeItem(BG_KEY); } catch (e) {}
  if (P.Preferences) (val ? P.Preferences.set({ key: BG_KEY, value: val }) : P.Preferences.remove({ key: BG_KEY })).catch(() => {});
}
function pickBg(file) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = async () => {
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const data = c.toDataURL('image/jpeg', 0.82);
    let stored = data;
    if (P.Filesystem) {
      try {
        // новое имя файла каждый раз — чтобы WebView не показал старую картинку из кэша
        const name = 'bg-' + Date.now() + '.jpg';
        const r = await P.Filesystem.writeFile({ path: name, data: data.split(',')[1], directory: 'DATA' });
        const old = (() => { try { return localStorage.getItem(BG_KEY); } catch (e) { return null; } })();
        if (old && !old.startsWith('data:')) P.Filesystem.deleteFile({ path: old.split('/').pop(), directory: 'DATA' }).catch(() => {});
        stored = r.uri;
      } catch (e) { stored = data; }
    }
    storeBg(stored);
    customBg = bgUrl(stored); bgShown = '';
    setBg(); buzz('ok'); toast('Фон обновлён');
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('Не получилось открыть это фото'); };
  img.src = url;
}
function resetBg() {
  const old = (() => { try { return localStorage.getItem(BG_KEY); } catch (e) { return null; } })();
  if (old && !old.startsWith('data:') && P.Filesystem) P.Filesystem.deleteFile({ path: old.split('/').pop(), directory: 'DATA' }).catch(() => {});
  customBg = null; storeBg(null);
  setBg(); buzz('l'); toast('Вернул стандартные фоны');
}
function loadBg() {
  try { customBg = bgUrl(localStorage.getItem(BG_KEY)); } catch (e) {}
  if (P.Preferences) P.Preferences.get({ key: BG_KEY }).then((r) => {
    const u = r && r.value ? bgUrl(r.value) : null;
    if (u && u !== customBg) { customBg = u; bgShown = ''; setBg(); }
  }).catch(() => {});
}

/* =================== Вкладки, полоса состояния, тема =================== */
let cur = 0, enterTmr;
function go(t) {
  if (Sheet.isOpen()) Sheet.close();
  if (t === cur) { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
  document.querySelectorAll('#nv .tab').forEach((x) => x.classList.toggle('on', +x.getAttribute('data-t') === t));
  for (let i = 0; i < 4; i++) { const s = $('s' + i); s.classList.toggle('on', i === t); s.classList.remove('enter'); }
  const s = $('s' + t);
  s.querySelectorAll('.card').forEach((c, i) => c.style.setProperty('--i', Math.min(i, 6)));
  void s.offsetWidth; s.classList.add('enter');
  // Снять класс анимации после её окончания: пока он висит, Chrome не размывает фон под стеклом
  clearTimeout(enterTmr); enterTmr = setTimeout(() => s.classList.remove('enter'), 900);
  window.scrollTo(0, 0);
  cur = t;
  setBg();
  if (tabDirty[t] || t === 2) { tabDirty[t] = false; TAB_RENDER[t](); }
  onScroll();
}
let sbarOn = false, barStyle = '';
function onScroll() {
  const on = window.scrollY > 150;
  if (on !== sbarOn) { sbarOn = on; $('sbar').classList.toggle('on', on); }
  setBars(on && S.cfg.theme === 'light' ? 'LIGHT' : 'DARK');
}
function setBars(style) {
  if (style === barStyle || !P.SystemBars) return;
  barStyle = style;
  try { P.SystemBars.setStyle({ style: style, bar: 'StatusBar' }); } catch (e) {}
}
function applyTheme() {
  const t = S.cfg.theme;
  document.documentElement.setAttribute('data-theme', t);
  document.querySelector('meta[name=theme-color]').setAttribute('content', t === 'light' ? '#F2F3F7' : t === 'glass' ? '#120F2B' : '#0B0C10');
  try { if (P.SystemBars) P.SystemBars.setStyle({ style: t === 'light' ? 'LIGHT' : 'DARK', bar: 'NavigationBar' }); } catch (e) {}
  barStyle = ''; onScroll();
  setBg();
}

/* =================== Прогресс: вкладки, итоги, графики =================== */
function periodDays(n) { const out = []; for (let i = n - 1; i >= 0; i--) out.push(shift(tk(), -i)); return out; }
function wrapW() { const w = document.querySelector('#s2 .wrap'); return Math.max(260, ((w && w.clientWidth) || 380) - 64); }
function legend(items) { return h('div', { class: 'legend' }, items.map((it) => h('span', null, h('i', { class: it[0] }), it[1]))); }

// «Красивый» шаг шкалы: 1, 2, 2.5, 5 × 10^n
function niceStep(max, ticks) {
  const raw = max / ticks, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}
const shortN = (v) => (v >= 10000 ? fmtG(Math.round(v / 100) / 10) + 'к' : fmtN(v));
// Столбчатый график по дням.
// o = { lo, hi, line, lineLabel, bandLabel, unit, cls(v) → 'ok'|'warn'|'low', fmt(v) — подписи чисел, tip(v) — текст подсказки, step — шаг шкалы }
// Числа над столбиками — для недели; для месяца — подсказка по нажатию.
function barChart(days, vals, o) {
  const wrap = h('div', { class: 'bars' });
  const W = wrapW(), H = 176, n = days.length, few = n <= 7;
  // справа — отдельное поле под подпись цели, чтобы она не закрывала столбики
  const L = 38, R = o.line || (o.lo && o.hi) ? 50 : 4, T = few ? 22 : 12, B = 22, iw = W - L - R, ih = H - T - B;
  const top0 = Math.max(o.hi || 0, o.line || 0, ...vals) * 1.08 || 1;
  const F = o.fmt || shortN;
  const st = o.step || niceStep(top0, 3), mx = Math.ceil(top0 / st) * st;
  const y = (v) => T + (1 - v / mx) * ih;
  const step = iw / n, bw = Math.max(4, Math.min(30, step * 0.62));
  const cx = (i) => L + i * step + step / 2;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '">';
  // шкала слева
  for (let v = 0; v <= mx + 0.001; v += st) {
    const yy = y(v).toFixed(1);
    svg += '<line class="gridl" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/>';
    svg += '<text class="ylab" x="' + (L - 6) + '" y="' + (+yy + 3.5) + '" text-anchor="end">' + F(v) + '</text>';
  }
  if (o.lo && o.hi) {
    svg += '<rect class="band" x="' + L + '" y="' + y(o.hi).toFixed(1) + '" width="' + iw + '" height="' + (y(o.lo) - y(o.hi)).toFixed(1) + '" rx="6"/>';
  }
  days.forEach((k, i) => {
    const v = vals[i], x = cx(i) - bw / 2;
    if (v > 0) {
      svg += '<rect class="b ' + o.cls(v) + (k === D ? ' sel' : '') + '" x="' + x.toFixed(1) + '" y="' + y(v).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(2, H - B - y(v)).toFixed(1) + '" rx="' + Math.min(6, bw / 2).toFixed(1) + '"/>';
      if (few) svg += '<text class="vlab" x="' + cx(i).toFixed(1) + '" y="' + (y(v) - 5).toFixed(1) + '" text-anchor="middle">' + F(v) + '</text>';
    } else svg += '<rect class="b none" x="' + x.toFixed(1) + '" y="' + (H - B - 3) + '" width="' + bw.toFixed(1) + '" height="3" rx="1.5"/>';
    const d = parse(k), lbl = few ? WDS[d.getDay()] : (d.getDate() === 1 || i === n - 1 || (n - 1 - i) % 5 === 0 ? String(d.getDate()) : '');
    if (lbl) svg += '<text class="xl' + (k === tk() ? ' today' : '') + '" x="' + cx(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + lbl + '</text>';
  });
  // Пунктир цели — с подписью прямо на линии
  if (o.line) {
    const ly = y(o.line);
    svg += '<line x1="' + L + '" x2="' + (W - R + 4) + '" y1="' + ly.toFixed(1) + '" y2="' + ly.toFixed(1) + '" class="goal"/>';
    // подпись в правом поле: «цель» / число
    const gx = W - R + 8;
    svg += '<text class="gtag" x="' + gx + '" y="' + (ly - 3).toFixed(1) + '">' + (o.lineWord || 'цель') + '</text>';
    svg += '<text class="gval" x="' + gx + '" y="' + (ly + 10).toFixed(1) + '">' + F(o.line) + '</text>';
  }
  if (o.lo && o.hi) {
    // границы нормы: тонкие линии и числа справа
    [o.hi, o.lo].forEach((v, j) => {
      const yy = y(v);
      svg += '<line class="bandl" x1="' + L + '" x2="' + (W - R + 4) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"/>';
      svg += '<text class="bandv" x="' + (W - R + 8) + '" y="' + (yy + (j ? 11 : -3)).toFixed(1) + '">' + shortN(v) + '</text>';
    });
    if (o.bandLabel) svg += '<text class="bandt" x="' + (W - R + 8) + '" y="' + ((y(o.hi) + y(o.lo)) / 2 + 4).toFixed(1) + '">' + o.bandLabel + '</text>';
  }
  svg += '</svg>';
  wrap.innerHTML = svg;
  // Нажатие на столбик — подсказка с датой и числом, из неё можно открыть день
  const tip = h('div', { class: 'btip hide' });
  wrap.appendChild(tip);
  wrap.firstChild.addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
    const i = Math.floor((px - L) / step);
    if (i < 0 || i >= n) { tip.classList.add('hide'); return; }
    const k = days[i], d = parse(k);
    buzz('l');
    tip.innerHTML = '';
    append(tip, [h('b', { text: !vals[i] ? '—' : o.tip ? o.tip(vals[i]) : fmtN(vals[i]) + (o.unit ? ' ' + o.unit : '') }),
      h('span', { text: WDS[d.getDay()] + ', ' + fmtLong(k) }),
      h('button', { onclick: (ev) => { ev.stopPropagation(); setDate(k); go(0); }, text: 'Открыть день →' })]);
    tip.classList.remove('hide');
    const left = Math.max(4, Math.min(r.width - 170, cx(i) / W * r.width - 85));
    tip.style.left = left + 'px';
  });
  return wrap;
}

// «Жидкость» в клетке календаря привычек: заливка снизу и медленная волна по поверхности
function liquid(r, seed) {
  const el = h('i', { class: 'fill', style: '--h:' + Math.round(r * 100) + '%;--wd:' + (5 + (seed % 4)) + 's' });
  el.appendChild(h('i', { class: 'wave' }));
  return el;
}
function showPTab(i) {
  S.cfg.pTab = i;
  [].forEach.call($('pTabs').children, (b) => b.classList.toggle('on', +b.getAttribute('data-p') === i));
  document.querySelectorAll('#s2 .pp').forEach((el) => el.classList.toggle('on', +el.getAttribute('data-pp') === i));
  $('pPeriod').classList.toggle('hide', i === 1); // у веса свой переключатель 30/90/всё
  if (i === 1) { chartSig = ''; renderChart(); }
}

/* ---------- Советы: одна неброская строка под карточкой, по твоим же данным. Выключаются в «Оформлении» ---------- */
function tipEl(text) {
  if (!text || S.cfg.tipsOn === false) return null;
  return h('div', { class: 'tip' }, h('span', { class: 'tip-i', text: '💡' }), h('span', { text: text }));
}
const avgOf = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
function tipKcal(days, logged, lt, avgK) {
  const g = S.goals;
  if (logged.length < 3) return 'Даже примерная запись лучше пропуска: пропущенные дни обычно самые калорийные.';
  // выходные против будней
  const we = logged.filter((k) => [0, 6].indexOf(parse(k).getDay()) >= 0).map((k) => totals(k).k);
  const wd = logged.filter((k) => [0, 6].indexOf(parse(k).getDay()) < 0).map((k) => totals(k).k);
  if (we.length && wd.length >= 2 && avgOf(we) - avgOf(wd) > 250) return 'В выходные ты ешь в среднем на ' + fmtN(avgOf(we) - avgOf(wd)) + ' ккал больше, чем в будни. Помогает заранее решить, где будет «свободный» приём пищи.';
  if (logged.length < days.length * 0.6) return 'Записано ' + logged.length + ' из ' + days.length + ' дней. Пропуски мешают увидеть картину — запиши хотя бы примерно.';
  // вечер против утра
  let eve = 0, all = 0;
  logged.forEach((k) => (S.food[k] || []).forEach((e) => { all += e.k; if (e.meal === 'd' || e.meal === 's') eve += e.k; }));
  if (all && eve / all > 0.55) return 'Ужин и перекусы — ' + Math.round(eve / all * 100) + '% калорий. Плотный завтрак с белком обычно убирает вечерний голод.';
  if (avgK > g.kMax) return 'В среднем выше нормы на ' + fmtN(avgK - g.kMax) + ' ккал. Проще всего срезать напитки, соусы и перекусы «на ходу».';
  if (avgK < g.kMin) return 'В среднем ниже нормы — слишком жёсткий дефицит тяжело держать и он чаще ведёт к срывам.';
  return 'Калории держатся в норме — это главное. Скачки в отдельные дни не страшны, важна неделя целиком.';
}
function tipProt(lt, avgP) {
  const g = S.goals;
  if (lt.length < 2) return null;
  if (avgP < g.pMin) return 'Не хватает ≈ ' + Math.round(g.pMin - avgP) + ' г белка в день. Это, например, 150 г творога, 2 яйца или 100 г курицы.';
  return 'Белок в норме: он дольше держит сытость и сохраняет мышцы, пока худеешь.';
}
function tipSteps(stDays, avgSt, stOk) {
  const g = S.goals;
  if (!stDays.length) return 'Шаги проще набирать кусками: 10 минут ходьбы после каждой еды — это ещё ≈ 3 000 шагов.';
  if (g.stMin && avgSt < g.stMin) { const lack = g.stMin - avgSt; return 'До цели в среднем не хватает ' + fmtN(lack) + ' шагов — это ≈ ' + Math.max(5, Math.round(lack / 100 / 5) * 5) + ' минут ходьбы. Пройдись после обеда или выйди на остановку раньше.'; }
  if (stOk >= stDays.length * 0.8) return 'Цель по шагам держится стабильно. Если легко — подними её на 1 000.';
  return 'В среднем цель выполнена, но есть провальные дни. Вечерняя прогулка на 15 минут их подстрахует.';
}
function tipHabits(r) {
  if (!S.habits.length) return null;
  if (r < 0.5 && S.habits.length > 4) return 'Выполняется меньше половины привычек. Оставь 3–4 главные — лучше меньше, но каждый день.';
  if (r >= 0.8) return 'Привычки держатся. Можно добавить одну новую — по одной за раз.';
  return 'Привязывай привычку к тому, что уже делаешь: «после кофе — вес», «после ужина — план еды на завтра».';
}
function tipWeight() {
  const ks = sorted(S.weights), from14 = shift(tk(), -13), last14 = ks.filter((k) => k >= from14);
  if (ks.length < 2) return null;
  if (last14.length < 7) return 'Взвешивайся каждое утро, после туалета и до еды: чем больше точек, тем честнее среднее за 7 дней.';
  const w7 = ks.filter((k) => k >= shift(tk(), -6)).map((k) => S.weights[k]);
  if (w7.length >= 3 && Math.max(...w7) - Math.min(...w7) >= 1.2) return 'За неделю вес прыгал на ' + fmtG(Math.max(...w7) - Math.min(...w7)) + ' кг — это вода и соль, а не жир. Смотри на толстую линию среднего.';
  return 'Скачки на 0,5–1 кг за день — нормально: солёный ужин или тренировка задерживают воду. Решения принимай по среднему за 2–3 недели.';
}
// Время отхода ко сну в минутах «от полудня», чтобы 23:30 и 00:30 были рядом
const bedMin = (b) => (toMin(b) - 720 + 1440) % 1440;
function tipSleep(days, slDays, avgSl, slGoal) {
  if (!slDays.length) return 'Сон влияет на аппетит: после короткой ночи сильнее тянет на сладкое и перекусы.';
  // короткие ночи и калории в тот же день
  const shortK = [], okK = [];
  days.forEach((k) => { const x = sleepOf(k); if (!x || !(S.food[k] || []).length) return; (x.m < 420 ? shortK : okK).push(totals(k).k); });
  if (shortK.length >= 2 && okK.length >= 2 && avgOf(shortK) - avgOf(okK) >= 150) return 'После ночей короче 7 часов ты ешь в среднем на ' + fmtN(avgOf(shortK) - avgOf(okK)) + ' ккал больше. Сон — тоже часть плана.';
  if (avgSl < 420) return 'В среднем меньше 7 часов. Ложиться на 20–30 минут раньше обычно проще, чем вставать позже.';
  const beds = days.map(sleepOf).filter((x) => x && x.b).map((x) => bedMin(x.b));
  if (beds.length >= 4) {
    const m = avgOf(beds), sd = Math.sqrt(avgOf(beds.map((v) => (v - m) * (v - m))));
    if (sd > 60) return 'Время отхода ко сну гуляет на ±' + Math.round(sd / 15) * 15 + ' минут. Постоянный режим, даже в выходные, улучшает и сон, и аппетит.';
  }
  if (avgSl < slGoal - 15) return 'До твоей нормы не хватает ≈ ' + fmtDur(slGoal - avgSl) + ' в среднем. Попробуй убрать экран за 30 минут до сна.';
  return 'Сон в норме — это помогает держать аппетит и вес под контролем.';
}
function renderSleepStat(days, slv, slDays, avgSl, slGoal) {
  const c = $('sleepStat'); if (!c) return;
  c.innerHTML = '';
  const n = days.length, okN = slv.filter((v) => v >= slGoal).length;
  const beds = days.map(sleepOf).filter((x) => x && x.b).map((x) => bedMin(x.b));
  const bedAvg = beds.length ? (Math.round(avgOf(beds) / 5) * 5 + 720) % 1440 : null;
  append(c, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Сон по дням' }), h('span', { class: 'pill', text: slDays.length ? '≈ ' + fmtDur(avgSl) : 'нет данных' })),
    barChart(days, slv.map((v) => v / 60), { line: slGoal / 60, lineWord: 'норма', step: 2, fmt: fmtG, tip: (v) => fmtDur(v * 60), cls: (v) => (v * 60 >= slGoal ? 'ok' : 'low') }),
    legend([['ok', 'норма'], ['low', 'меньше'], ['goal', 'норма ' + fmtDur(slGoal)]]),
    h('p', { class: 'mut hint2', text: slDays.length ? 'Норма выполнена ' + okN + ' из ' + n + ' ' + plural(n, 'ночи', 'ночей', 'ночей') + (bedAvg !== null ? ' · ложишься в среднем в ' + pad(Math.floor(bedAvg / 60)) + ':' + pad(bedAvg % 60) : '') + '.' : 'Сон записывается на главной: карточка «Сон». Или подключи Samsung Health — он будет подтягиваться сам.' }),
    tipEl(tipSleep(days, slDays, avgSl, slGoal))
  ]);
}

function renderStats() {
  if (cur !== 2) return; // графики меряют ширину экрана — рисуем, только когда вкладка видна
  const n = S.cfg.pRange || 7, days = periodDays(n), g = S.goals;
  const tots = days.map(totals), logged = days.filter((k) => (S.food[k] || []).length);
  const lt = logged.map(totals);
  const avgK = lt.length ? lt.reduce((a, t) => a + t.k, 0) / lt.length : 0;
  const avgP = lt.length ? lt.reduce((a, t) => a + t.p, 0) / lt.length : 0;
  const inRange = lt.filter((t) => t.k >= g.kMin && t.k <= g.kMax).length;
  const stv = days.map(steps), stDays = stv.filter((v) => v > 0);
  const avgSt = stDays.length ? stDays.reduce((a, v) => a + v, 0) / stDays.length : 0;
  const stOk = stv.filter((v) => g.stMin && v >= g.stMin).length;
  const wk = days.filter((k) => S.weights[k]);
  const wCh = wk.length >= 2 ? S.weights[wk[wk.length - 1]] - S.weights[wk[0]] : null;
  const habPct = S.habits.length ? Math.round(days.reduce((a, k) => a + doneCount(k), 0) / (days.length * S.habits.length) * 100) : 0;
  const slv = days.map((k) => { const x = sleepOf(k); return x ? x.m : 0; }), slDays = slv.filter((v) => v > 0);
  const avgSl = slDays.length ? slDays.reduce((a, v) => a + v, 0) / slDays.length : 0, slGoal = S.cfg.sleepGoal || 480;
  const per = n === 7 ? 'за неделю' : 'за месяц';
  const kv = (k, v, sub, cls) => h('div', null, h('span', null, k, sub ? h('small', { text: sub }) : null), h('b', { class: cls || '', text: v }));

  // Переключатель периода — общий для «Обзора», «Питания» и «Активности»
  const pp = $('pPeriod'); pp.innerHTML = '';
  pp.appendChild(seg([{ v: 7, t: 'Последние 7 дней' }, { v: 30, t: 'Последние 30 дней' }], n, (v) => { S.cfg.pRange = +v; save(); renderStats(); }));
  [].forEach.call($('pTabs').children, (b) => { b.onclick = () => { buzz('l'); showPTab(+b.getAttribute('data-p')); save(); }; });
  showPTab(S.cfg.pTab || 0);

  // ---- Обзор
  const sc = $('sumCard'); sc.innerHTML = '';
  let tip;
  if (logged.length < 3) tip = 'Записывай еду каждый день — через пару дней здесь появятся выводы.';
  else if (inRange >= Math.ceil(logged.length * 0.7)) tip = 'Отличная работа: большинство дней калории в норме.';
  else if (avgK > g.kMax) tip = 'В среднем больше нормы. Начинай приём пищи с белка и овощей, порцию накладывай один раз.';
  else if (avgK < g.kMin) tip = 'В среднем меньше нормы — слишком жёсткий дефицит тяжело держать. Добавь еды.';
  else tip = 'Среднее в норме, но дни скачут. Помогает решать с вечера, что ешь завтра.';
  append(sc, [
    h('h2', { text: n === 7 ? 'Итоги недели' : 'Итоги месяца' }),
    h('div', { class: 'kv' },
      kv('Ел в среднем', lt.length ? fmtN(avgK) + ' ккал' : '—', 'в день, ' + lt.length + ' ' + plural(lt.length, 'день', 'дня', 'дней') + ' с записями'),
      kv('Калории в норме', lt.length ? inRange + ' из ' + lt.length : '—', 'норма ' + fmtN(g.kMin) + '–' + fmtN(g.kMax), lt.length && inRange === lt.length ? 'good' : ''),
      kv('Белок в среднем', lt.length ? Math.round(avgP) + ' г' : '—', 'цель от ' + g.pMin + ' г', lt.length && avgP >= g.pMin ? 'good' : ''),
      kv('Шаги в среднем', stDays.length ? fmtN(avgSt) : '—', 'цель ' + fmtN(g.stMin), stDays.length && avgSt >= g.stMin ? 'good' : ''),
      kv('Вес', wCh === null ? '—' : (wCh > 0 ? '+' : wCh < 0 ? '−' : '') + fmt1(Math.abs(wCh)) + ' кг', per, wCh !== null && ((weightMode() === 'lose' && wCh < 0) || (weightMode() === 'gain' && wCh > 0)) ? 'good' : ''),
      kv('Привычки', S.habits.length ? habPct + '%' : '—', 'выполнено ' + per, habPct >= 80 ? 'good' : ''),
      slDays.length ? kv('Сон в среднем', fmtDur(avgSl), 'норма ' + fmtDur(slGoal), avgSl >= slGoal - 15 ? 'good' : '') : null),
    tipEl(tip)
  ]);
  const ss = $('sumStreak'); ss.innerHTML = '';
  const as = actStreak(), ab = actBest();
  append(ss, [h('button', { class: 'sum-streak' + (as.today ? '' : ' off'), onclick: () => { buzz('l'); Sheet.open(viewStreak()); } },
    h('span', { class: 'fire', text: '🔥' }),
    h('span', { class: 't' }, h('b', { text: as.n + ' ' + dniWord(as.n) + ' подряд' }), h('small', { text: as.today ? 'Сегодня засчитан · лучшая серия ' + ab + ' ' + dniWord(ab) : 'Сегодня ещё не отмечен · лучшая ' + ab + ' ' + dniWord(ab) })),
    h('span', { class: 'chev' }, icon(IC.right)))]);

  // ---- Питание
  const kc = $('kcalCard'); kc.innerHTML = '';
  append(kc, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Калории по дням' }), h('span', { class: 'pill', text: lt.length ? '≈ ' + fmtN(avgK) + ' в день' : 'нет записей' })),
    barChart(days, tots.map((t) => t.k), { lo: g.kMin, hi: g.kMax, bandLabel: 'норма', unit: 'ккал', cls: (v) => (v > g.kMax ? 'warn' : v >= g.kMin ? 'ok' : 'low') }),
    legend([['band', 'норма ' + fmtN(g.kMin) + '–' + fmtN(g.kMax)], ['ok', 'в норме'], ['low', 'меньше'], ['warn', 'больше']]),
    h('p', { class: 'mut hint2', text: 'Цель на день — ' + fmtN(g.kcal) + ' ккал, всё в зелёной полосе засчитывается. Нажми на столбик — покажу число и дату.' }),
    tipEl(tipKcal(days, logged, lt, avgK))
  ]);
  const pc = $('protCard'); pc.innerHTML = '';
  append(pc, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Белок по дням' }), h('span', { class: 'pill', text: lt.length ? '≈ ' + Math.round(avgP) + ' г в день' : 'нет записей' })),
    barChart(days, tots.map((t) => Math.round(t.p)), { line: g.pMin, lineWord: 'норма', unit: 'г белка', cls: (v) => (v >= g.pMin ? 'ok' : 'low') }),
    legend([['ok', 'норма'], ['low', 'меньше нормы'], ['goal', 'от ' + g.pMin + ' г']]),
    tipEl(tipProt(lt, avgP))
  ]);

  // ---- Активность
  const tc = $('stepsCard'); tc.innerHTML = '';
  append(tc, [
    h('div', { class: 'card-head' }, h('h2', { text: 'Шаги по дням' }), h('span', { class: 'pill', text: stDays.length ? '≈ ' + fmtN(avgSt) + ' в день' : 'нет данных' })),
    barChart(days, stv, { line: g.stMin, lineWord: 'цель', unit: 'шагов', cls: (v) => (v >= g.stMin ? 'ok' : 'low') }),
    legend([['ok', 'цель выполнена'], ['low', 'меньше'], ['goal', 'цель ' + fmtN(g.stMin)]]),
    h('p', { class: 'mut hint2', text: 'Цель выполнена ' + stOk + ' из ' + n + ' ' + plural(n, 'дня', 'дней', 'дней') + '.' }),
    tipEl(tipSteps(stDays, avgSt, stOk))
  ]);
  renderSleepStat(days, slv, slDays, avgSl, slGoal);
  const hc = $('habCard'); hc.innerHTML = '';
  hc.appendChild(h('div', { class: 'card-head' }, h('h2', { text: 'Привычки за 5 недель' })));
  if (!S.habits.length) { hc.appendChild(h('div', { class: 'empty', text: 'Добавь привычки в «Профиле».' })); return; }
  hc.appendChild(h('p', { class: 'mut hint2', style: 'margin:-6px 0 10px', text: 'Чем выше заливка клетки, тем больше привычек выполнено в этот день. Нажми на день, чтобы открыть его.' }));
  const grid = h('div', { class: 'heat2' });
  ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((w) => grid.appendChild(h('span', { class: 'hd', text: w })));
  const dow = (parse(tk()).getDay() + 6) % 7; // 0 = понедельник
  const start = shift(tk(), -(dow + 28));
  let sum = 0, cnt = 0, perfect = 0;
  for (let i = 0; i < 35; i++) {
    const k = shift(start, i), fut = k > tk();
    const dn = fut ? 0 : doneCount(k), r = dn / S.habits.length;
    if (!fut) { sum += r; cnt++; if (r === 1) perfect++; }
    const cell = h('button', { class: 'hc' + (fut ? ' fut' : '') + (k === tk() ? ' today' : '') + (r === 1 ? ' full' : ''), 'aria-label': fmtLong(k) + ': ' + dn + ' из ' + S.habits.length },
      fut || !r ? null : liquid(r, i), h('b', { text: String(parse(k).getDate()) }));
    if (!fut) cell.onclick = () => { buzz('l'); setDate(k); go(0); };
    grid.appendChild(cell);
  }
  append(hc, [grid,
    h('div', { class: 'heat-leg' }, h('i', { class: 'h0' }), 'ничего', h('i', { class: 'h1' }), 'часть', h('i', { class: 'h2' }), 'все привычки'),
    h('div', { class: 'kv', style: 'margin-top:12px' },
      kv('Выполнено в среднем', Math.round(cnt ? sum / cnt * 100 : 0) + '%', 'за 5 недель'),
      kv('Идеальных дней', String(perfect), 'все привычки за день')),
    tipEl(tipHabits(cnt ? sum / cnt : 0))]);
}

/* ---------- График веса: точки, среднее за 7 дней, цель ---------- */
let chartSig = '';
function renderChart() {
  const box = $('chart');
  if (!box || cur !== 2) return;
  const all = sorted(S.weights);
  const from = S.cfg.wRange ? shift(tk(), -S.cfg.wRange) : '0000';
  const ks = all.filter((k) => k >= from);
  const W = wrapW(), H = 200;
  const sig = [W, S.cfg.wRange, ks.join(), ks.map((k) => S.weights[k]).join(), S.profile.gw, S.cfg.theme].join('|');
  if (sig === chartSig) return;
  chartSig = sig;
  box.innerHTML = '';
  [].forEach.call($('wRange').children, (x) => x.classList.toggle('on', +x.getAttribute('data-v') === S.cfg.wRange));
  if (ks.length < 2) {
    box.appendChild(h('div', { class: 'wempty', html: '<svg viewBox="0 0 120 48"><path d="M4 40 C30 34 40 10 60 18 S95 30 116 8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/></svg>' }));
    box.firstChild.appendChild(h('div', { text: all.length < 2 ? 'График появится после второго взвешивания. Взвешивайся утром, до еды — так точнее.' : 'За этот период мало записей — выбери «Всё время».' }));
    if (all.length < 2) box.firstChild.appendChild(h('button', { class: 'btn', onclick: () => Sheet.open(viewMeasure('w', tk())) }, 'Записать вес'));
    return;
  }
  const pts = ks.map((k) => S.weights[k]);
  let mn = Math.min(...pts), mx = Math.max(...pts);
  const gw = S.profile.gw, showGoal = gw && gw >= mn - 3 && gw <= mx + 3;
  if (showGoal) { mn = Math.min(mn, gw); mx = Math.max(mx, gw); }
  const padY = Math.max(0.4, (mx - mn) * 0.12); mn -= padY; mx += padY;
  const L = 36, R = 10, T = 10, B = 24, iw = W - L - R, ih = H - T - B;
  const t0 = parse(ks[0]).getTime(), t1 = parse(ks[ks.length - 1]).getTime(), span = (t1 - t0) || 1;
  const X = (k) => L + (parse(k).getTime() - t0) / span * iw;
  const Y = (v) => T + (1 - (v - mn) / (mx - mn)) * ih;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '">';
  for (let i = 0; i <= 3; i++) {
    const v = mn + (mx - mn) * i / 3, yy = Y(v).toFixed(1);
    svg += '<line class="gridl" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text class="ylab" x="' + (L - 6) + '" y="' + (+yy + 4) + '" text-anchor="end">' + fmtG(r1(v)) + '</text>';
  }
  if (showGoal) {
    const gy = Y(gw).toFixed(1);
    svg += '<line class="goalw" x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '"/><text class="goalt" x="' + (W - R) + '" y="' + (+gy - 5) + '" text-anchor="end">цель ' + fmtG(gw) + '</text>';
  }
  // тонкая линия — сами взвешивания, толстая — среднее за 7 дней (сглаживает скачки воды)
  svg += '<path class="raw" d="' + ks.map((k, i) => (i ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(S.weights[k]).toFixed(1)).join(' ') + '"/>';
  const avgPts = ks.map((k) => { const a = shift(k, -6); const vv = ks.filter((x) => x >= a && x <= k).map((x) => S.weights[x]); return [X(k), Y(vv.reduce((s, v) => s + v, 0) / vv.length)]; });
  svg += '<path class="avgl" d="' + avgPts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + '"/>';
  if (ks.length <= 60) ks.forEach((k, i) => { svg += '<circle class="pt' + (i === ks.length - 1 ? ' last' : '') + '" cx="' + X(k).toFixed(1) + '" cy="' + Y(S.weights[k]).toFixed(1) + '" r="' + (i === ks.length - 1 ? 5.5 : 3) + '"/>'; });
  // значение последнего взвешивания — прямо у точки
  { const lk = ks[ks.length - 1], lx = X(lk), ly = Y(S.weights[lk]), txt = fmtG(S.weights[lk]) + ' кг', tw = txt.length * 7 + 14;
    const bx = Math.max(L, lx - tw - 8), by = ly < T + 24 ? ly + 10 : ly - 28;
    svg += '<rect class="tagbg" x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + tw + '" height="20" rx="10"/><text class="tag" x="' + (bx + tw / 2).toFixed(1) + '" y="' + (by + 14).toFixed(1) + '" text-anchor="middle">' + txt + '</text>'; }
  // Подписи дат: первая, последняя и средняя — только если не наезжают друг на друга
  const first = ks[0], last = ks[ks.length - 1], mid = ks[Math.floor(ks.length / 2)];
  const labs = [[first, 'start']];
  if (last !== first) labs.push([last, 'end']);
  if (mid !== first && mid !== last && X(mid) - X(first) > 56 && X(last) - X(mid) > 56) labs.push([mid, 'middle']);
  labs.forEach((x) => { svg += '<text class="xlab" x="' + X(x[0]).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + x[1] + '">' + fmtD(x[0]) + '</text>'; });
  svg += '</svg>';
  box.insertAdjacentHTML('beforeend', svg);
  box.appendChild(h('div', { class: 'legend', style: 'margin-top:4px' }, h('span', null, h('i', { class: 'wl-avg' }), 'среднее за 7 дней'), h('span', null, h('i', { class: 'wl-raw' }), 'взвешивания'), showGoal ? h('span', null, h('i', { class: 'wl-goal' }), 'цель') : null));
}

/* =================== Календарь: прыжок в любой день =================== */
function viewCalendar() {
  const d0 = parse(D);
  const st = { y: d0.getFullYear(), m: d0.getMonth() };
  const view = {
    render() {
      const first = new Date(st.y, st.m, 1), days = new Date(st.y, st.m + 1, 0).getDate();
      const off = (first.getDay() + 6) % 7, g = S.goals;
      const grid = h('div', { class: 'cal' });
      ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((w) => grid.appendChild(h('span', { class: 'hd', text: w })));
      for (let i = 0; i < off; i++) grid.appendChild(h('span'));
      for (let d = 1; d <= days; d++) {
        const k = dk(new Date(st.y, st.m, d)), fut = k > tk();
        const t = totals(k), has = (S.food[k] || []).length;
        const fcls = !has ? '' : t.k > g.kMax ? 'warn' : t.k >= g.kMin ? 'ok' : 'low';
        const all = S.habits.length && doneCount(k) === S.habits.length;
        grid.appendChild(h('button', {
          class: 'cd' + (fut ? ' fut' : '') + (k === tk() ? ' today' : '') + (k === D ? ' sel' : '') + (all ? ' all' : ''),
          disabled: fut, onclick: () => { buzz('l'); setDate(k); Sheet.close(); }
        }, h('b', { text: String(d) }), h('i', { class: 'dot ' + fcls }), S.weights[k] ? h('em', { text: fmt1(S.weights[k]) }) : null));
      }
      const canNext = new Date(st.y, st.m + 1, 1) <= parse(tk());
      return h('div', null,
        sheetHead('Календарь'),
        h('div', { class: 'cal-nav' },
          h('button', { class: 'back', 'aria-label': 'Предыдущий месяц', onclick: () => { st.m--; if (st.m < 0) { st.m = 11; st.y--; } Sheet.show(); } }, icon(IC.left)),
          h('b', { text: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'][st.m] + ' ' + st.y }),
          h('button', { class: 'back', 'aria-label': 'Следующий месяц', disabled: !canNext, onclick: () => { if (!canNext) return; st.m++; if (st.m > 11) { st.m = 0; st.y++; } Sheet.show(); } }, icon(IC.right))),
        grid,
        legend([['ok', 'калории в коридоре'], ['low', 'меньше'], ['warn', 'больше'], ['all', 'все привычки']]),
        h('button', { class: 'btn full', onclick: () => { setDate(tk()); Sheet.close(); } }, 'Сегодня'));
    }
  };
  return view;
}

/* =================== Мои блюда: приём пищи одним нажатием =================== */
function dishKcal(d) { return d.items.reduce((a, e) => a + e.k, 0); }
function addDish(d, meal) {
  const list = foods(D), added = d.items.map((e) => Object.assign({}, e, { id: uid(), meal: meal, ref: Object.assign({}, e.ref) }));
  added.forEach((e) => list.push(e));
  save(); renderAll(); buzz('m');
  toast('Добавлено блюдо «' + d.n + '» · ' + fmtN(dishKcal(d)) + ' ккал', () => {
    added.forEach((e) => { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); }); save(); renderAll();
  });
}
function viewSaveDish(items, defName) {
  return {
    render() {
      const n = txtIn(defName, 'Например, Мой завтрак');
      const kc = items.reduce((a, e) => a + e.k, 0);
      return h('div', null, sheetHead('Сохранить как блюдо'),
        h('p', { class: 'mut', style: 'margin:0 0 12px;font-size:14px', text: 'Потом его можно добавить целиком одним нажатием — в «+» → «Мои блюда».' }),
        field('Название', n),
        h('div', { class: 'sec-t', text: items.length + ' ' + plural(items.length, 'продукт', 'продукта', 'продуктов') + ' · ' + fmtN(kc) + ' ккал' }),
        items.map((e) => h('div', { class: 'li' }, h('div', { class: 't' }, e.n, h('small', { text: amountText(e) + ' · ' + fmtN(e.k) + ' ккал' })))),
        h('button', { class: 'btn full', onclick: () => {
          const name = n.value.trim(); if (!name) { toast('Напиши название'); n.focus(); return; }
          S.dishes.unshift({ id: 'd' + uid(), n: name, items: items.map((e) => { const c = Object.assign({}, e, { ref: Object.assign({}, e.ref) }); delete c.id; return c; }) });
          save(); renderAll(); buzz('ok'); toast('Блюдо «' + name + '» сохранено'); Sheet.close();
        } }, 'Сохранить'));
    }
  };
}
// Блюдо. manage — правка (название, состав, порции); isNew — новое блюдо, собирается с нуля прямо здесь.
function viewDish(d, meal, manage, isNew) {
  const st = { meal: meal || mealByTime(), name: d.n, items: d.items.map((e) => Object.assign({}, e, { ref: Object.assign({}, e.ref) })) };
  const entryOf = (x) => { const v = calc(x.ref, x.mode, x.q); return { n: x.n, meal: 'b', mode: x.mode, q: x.q, k: v.k, p: v.p, f: v.f, c: v.c, ref: Object.assign({}, x.ref) }; };
  const changed = () => { Sheet.dirty = true; };
  const view = {
    render() {
      const nm = manage ? txtIn(st.name, 'Например, Мой завтрак') : null;
      if (nm) nm.addEventListener('input', () => { st.name = nm.value; });
      const kc = st.items.reduce((a, e) => a + e.k, 0);
      // выбранный в поиске продукт возвращается сюда
      const addItem = (x) => { st.items.push(entryOf(x)); buzz('m'); Sheet.popTo(view); changed(); };
      const editItem = (i) => Sheet.push(viewPortion(Object.assign({ n: st.items[i].n }, st.items[i].ref), {
        mode: st.items[i].mode, q: st.items[i].q, pickLabel: 'Сохранить порцию',
        pick: (x) => { st.items[i] = entryOf(x); buzz('m'); Sheet.popTo(view); changed(); }
      }));
      const rows = st.items.map((e, i) => h('div', { class: 'li' },
        h('div', { class: 't', onclick: manage ? () => editItem(i) : null }, e.n, h('small', { text: amountText(e) + ' · ' + fmtN(e.k) + ' ккал' })),
        manage ? h('button', { class: 'icon-btn', 'aria-label': 'Убрать из блюда', onclick: () => { st.items.splice(i, 1); buzz('l'); Sheet.show(); changed(); } }, icon(IC.x)) : null));
      const saveDish = () => {
        const name = st.name.trim();
        if (!name) { toast('Напиши название блюда'); if (nm) nm.focus(); return; }
        if (!st.items.length) { toast('Добавь в блюдо хотя бы один продукт'); return; }
        d.n = name; d.items = st.items.map((e) => { const c = Object.assign({}, e, { ref: Object.assign({}, e.ref) }); delete c.id; return c; });
        if (isNew) { d.id = 'd' + uid(); S.dishes.unshift(d); }
        save(); renderAll(); buzz('ok'); toast(isNew ? 'Блюдо «' + name + '» создано' : 'Блюдо сохранено');
        Sheet.dirty = false; closeOrPop();
      };
      return h('div', null, sheetHead(isNew ? 'Новое блюдо' : manage ? 'Блюдо' : d.n),
        nm ? field('Название', nm) : null,
        h('div', { class: 'sec-t', text: st.items.length ? 'Состав · ' + st.items.length + ' ' + plural(st.items.length, 'продукт', 'продукта', 'продуктов') + ' · ' + fmtN(kc) + ' ккал' : 'Состав' }),
        rows,
        manage && !st.items.length ? h('div', { class: 'empty-s', text: 'Пока пусто — добавь продукты, из которых состоит блюдо.' }) : null,
        manage ? h('button', { class: 'add-line', onclick: () => Sheet.push(viewAdd(st.meal, { pick: addItem })) }, '+ Добавить продукт') : null,
        manage && st.items.length > 1 ? h('p', { class: 'mut', style: 'font-size:12.5px;margin:6px 2px 0', text: 'Нажми на продукт, чтобы изменить его порцию.' }) : null,
        manage ? h('button', { class: 'btn full', onclick: saveDish }, isNew ? 'Создать блюдо' : 'Сохранить изменения') : null,
        !isNew ? h('div', { class: 'dish-add' },
          h('label', { class: 'lbl', text: 'Добавить в дневник — куда' }), mealSel(st),
          h('button', { class: manage ? 'btn sec full' : 'btn full', onclick: () => { addDish({ n: st.name.trim() || d.n, items: st.items }, st.meal); Sheet.close(); } }, 'Добавить в дневник · ' + fmtN(kc) + ' ккал')) : null,
        !isNew ? h('button', { class: 'btn danger-btn full', onclick: () => {
          if (!window.confirm('Удалить блюдо «' + d.n + '»? Записи в дневнике останутся.')) return;
          S.dishes = S.dishes.filter((x) => x !== d); save(); renderAll(); toast('Блюдо удалено'); Sheet.dirty = false; closeOrPop();
        } }, 'Удалить блюдо') : null);
    }
  };
  return view;
}

/* =================== Серия активности (как в Duolingo) =================== */
// Есть ли за день что-то, записанное самим (авто-шаги и авто-сон из Health Connect не считаются: это не твоё действие)
function dayHasEntries(k) {
  if ((S.food[k] || []).length) return true;
  if (S.weights[k] || S.waist[k]) return true;
  if (S.sleep[k] && S.sleep[k].src === 'manual') return true;
  const d = S.days[k];
  if (!d) return false;
  return d.w > 0 || (d.src === 'manual' && +d.st > 0) || !!(d.note && d.note.trim()) || Object.keys(d.h || {}).length > 0;
}
// Журнал серии: при каждом сохранении отмечаем только СЕГОДНЯШНИЙ день. Запись задним числом
// (например, вчерашний ужин, добавленный сегодня) меняет данные вчера, но не журнал — серию она не продлевает.
function markAct() {
  const t = tk();
  if (dayHasEntries(t)) S.act[t] = 1; else delete S.act[t];
}
// Активный день для серии. Дни до обновления (actSince) журнала не имеют — для них по-старому, по данным дня.
function activeDay(k) {
  if (k === tk() || k < (S.cfg.actSince || '0000')) return dayHasEntries(k);
  return !!S.act[k];
}
// Текущая серия: если сегодня уже активен — считаем с сегодня, иначе со вчера (серия жива до полуночи)
function actStreak() {
  const t = tk(), on = activeDay(t);
  let c = on ? t : shift(t, -1), n = 0;
  while (activeDay(c)) { n++; c = shift(c, -1); }
  return { n: n, today: on };
}
function actBest() {
  const ks = [].concat(Object.keys(S.food), Object.keys(S.weights), Object.keys(S.waist), Object.keys(S.days), Object.keys(S.act), Object.keys(S.sleep)).sort();
  if (!ks.length) return 0;
  let best = 0, run = 0, k = ks[0];
  const end = tk();
  for (let guard = 0; k <= end && guard < 4000; guard++) { if (activeDay(k)) { run++; best = Math.max(best, run); } else run = 0; k = shift(k, 1); }
  return best;
}
const STREAK_MILES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 730, 1000];
function dniWord(n) { return plural(n, 'день', 'дня', 'дней'); }

function renderStreakPill() {} // серия теперь в верхней строке, рядом с датой (renderDateNav)

// Вызывается при каждом сохранении: заметить первое действие за день
let actTodayKnown = null;
function streakCheck() {
  const on = activeDay(tk());
  if (actTodayKnown === false && on) {
    const n = actStreak().n;
    streakBump = true; // значок серии подпрыгнет при следующей перерисовке
    document.querySelectorAll('.dn-streak').forEach((el) => { el.classList.remove('off', 'bump'); void el.offsetWidth; el.classList.add('bump'); });
    if (STREAK_MILES.indexOf(n) >= 0) setTimeout(() => { celebrateStreak(n); }, 400);
    else buzz('m');
    scheduleStreakRem(); // сегодня уже отмечен — сегодняшнее напоминание не нужно
  }
  actTodayKnown = on;
}
function celebrateStreak(n) {
  // те же конфетти, что и для привычек, но со своим текстом
  const prevToast = toast;
  celebrate();
  prevToast('🔥 Серия ' + n + ' ' + dniWord(n) + '! Так держать');
}

function viewStreak() {
  return {
    render() {
      const s = actStreak(), best = actBest();
      const next = STREAK_MILES.find((m) => m > s.n) || s.n + 100;
      const prevM = [0].concat(STREAK_MILES).filter((m) => m <= s.n).pop() || 0;
      const status = s.n === 0
        ? 'Запиши что-нибудь сегодня — и серия начнётся.'
        : s.today ? 'Сегодня уже засчитан ✓ Приходи завтра, чтобы продолжить.'
          : 'Сегодня ещё ничего не записано. Запиши еду, вес или воду до полуночи — иначе серия сгорит.';
      // Эта неделя: Пн…Вс
      const wk = h('div', { class: 'wk7' });
      const dow = (parse(tk()).getDay() + 6) % 7, mon = shift(tk(), -dow);
      ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((w, i) => {
        const k = shift(mon, i), fut = k > tk(), on = !fut && activeDay(k);
        wk.appendChild(h('div', { class: (on ? 'on' : '') + (k === tk() ? ' today' : '') + (fut ? ' fut' : '') }, h('span', { text: w }), h('i', { text: on ? '✓' : '' })));
      });
      // Месяц с числами
      const now = parse(tk()), first = new Date(now.getFullYear(), now.getMonth(), 1);
      const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), off = (first.getDay() + 6) % 7;
      const cal = h('div', { class: 'mcal' });
      ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((w) => cal.appendChild(h('span', { class: 'hd', text: w })));
      for (let i = 0; i < off; i++) cal.appendChild(h('b', { class: 'pad' }));
      for (let d = 1; d <= dim; d++) {
        const k = dk(new Date(now.getFullYear(), now.getMonth(), d)), fut = k > tk();
        cal.appendChild(h('b', { class: (fut ? 'fut' : activeDay(k) ? 'on' : '') + (k === tk() ? ' today' : ''), text: String(d) }));
      }
      const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
      const daysThisMonth = Array.from({ length: now.getDate() }, (_, i) => dk(new Date(now.getFullYear(), now.getMonth(), i + 1))).filter(activeDay).length;
      return h('div', null, sheetHead('Серия'),
        h('div', { class: 'st-card' + (s.today ? '' : ' off') },
          h('div', { class: 'row1' }, h('div', { class: 'fire', text: '🔥' }),
            h('div', null, h('div', { class: 'n', text: String(s.n) }), h('div', { class: 'nl', text: dniWord(s.n) + ' подряд' }))),
          h('div', { class: 'stat', text: status })),
        h('div', { class: 'sec-t', text: 'Эта неделя' }), wk,
        h('div', { class: 'sec-t', text: 'До цели ' + next + ' ' + dniWord(next) }),
        h('div', { class: 'goalbar' }, h('i', { style: 'width:' + Math.round((s.n - prevM) / Math.max(1, next - prevM) * 100) + '%' })),
        h('div', { class: 'mut', style: 'font-size:13px;margin-top:6px', text: 'Осталось ' + (next - s.n) + ' ' + dniWord(next - s.n) + ' · лучшая серия ' + best + ' ' + dniWord(best) }),
        h('div', { class: 'sec-t', text: MONTHS[now.getMonth()] + ' · активных дней ' + daysThisMonth }), cal,
        h('div', { class: 'sec-t', text: 'Что засчитывает день' }),
        h('div', { class: 'counts' }, ['🍽 еда', '⚖️ вес или талия', '💧 вода', '✓ привычка', '👟 шаги вручную', '😴 сон вручную', '✎ заметка дня'].map((t) => h('span', { text: t }))),
        h('p', { class: 'mut', style: 'font-size:13px', text: 'День засчитывается, только если записать что-то в тот же день: записи задним числом серию не продлевают. Авто-шаги и авто-сон тоже не считаются — нужно отметить что-то самому. Напоминание о серии: «Профиль» → «Напоминания».' }));
    }
  };
}

// Напоминание «не потеряй серию»: разовые уведомления на 7 дней вперёд в заданное время.
// Сегодняшнее не ставится, если день уже засчитан. Пересчитывается при каждом открытии и при первом действии за день.
const SR_IDS = [200, 201, 202, 203, 204, 205, 206];
async function scheduleStreakRem() {
  const LN = P.LocalNotifications;
  if (!LN) return;
  try {
    await LN.cancel({ notifications: SR_IDS.map((id) => ({ id: id })) });
    if (!S.cfg.notifOn || !S.cfg.streakRem || !validTime(S.cfg.streakTime)) return;
    const perm = await LN.checkPermissions();
    if (perm.display !== 'granted') return;
    const hm = S.cfg.streakTime.split(':'), now = new Date(), s = actStreak(), list = [];
    for (let i = 0; i < 7; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, +hm[0], +hm[1]);
      if (at <= now) continue;
      if (i === 0 && s.today) continue;
      list.push({
        id: SR_IDS[i], channelId: 'daily', smallIcon: 'ic_stat_plan', iconColor: '#FF4F5E', extra: { go: 'today' },
        title: i === 0 && s.n > 0 ? 'Серия ' + s.n + ' ' + dniWord(s.n) + ' 🔥' : 'Не потеряй серию 🔥',
        body: 'Запиши еду, вес или воду — и день засчитается.',
        schedule: { at: at, allowWhileIdle: true }
      });
    }
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) {}
}

/* =================== Обновления приложения ===================
   При каждом запуске (и при возвращении в приложение — не чаще раза в 10 минут, у GitHub лимит запросов)
   спрашиваем у GitHub последний релиз. Если он новее установленного — плашка на главной: «Обновить» и «Что нового». */
const REPO = 'uncrual/fitness-tracker';
let appVer = '', upd = null, updAt = 0, updBusy = false;
const isVer = (v) => /^\d+\.\d+\.\d+$/.test(v);
function verCmp(a, b) { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }
function ghFetch(url) {
  const req = fetch(url, NATIVE ? { headers: { 'User-Agent': 'MoyPlan' } } : undefined).then((r) => {
    if (r && r.status && !r.ok) throw new Error('GitHub ответил ' + r.status + (r.status === 403 || r.status === 429 ? ' (слишком много запросов)' : ''));
    return typeof r.json === 'function' ? r.json() : r;
  });
  return Promise.race([req, new Promise((_, rej) => setTimeout(() => rej(new Error('GitHub не ответил за 12 секунд')), 12000))]);
}
// Где узнать последнюю версию. Сначала — файл version.json в репозитории: обычные файлы GitHub отдаёт
// без лимита на запросы (у API — 60 в час на IP, а у мобильного оператора один IP на тысячи людей).
// Запасной путь — API релизов.
async function latestRelease() {
  try {
    const j = await ghFetch('https://raw.githubusercontent.com/' + REPO + '/main/version.json?t=' + Date.now());
    if (j && isVer(String(j.version || ''))) return { version: j.version, notes: String(j.notes || ''), url: j.url, apk: j.apk };
    throw new Error('в version.json нет номера версии');
  } catch (e1) {
    try {
      const j = await ghFetch('https://api.github.com/repos/' + REPO + '/releases/latest');
      if (!j || !j.tag_name) throw new Error('пустой ответ');
      const apk = (j.assets || []).find((x) => /\.apk$/i.test(x.name));
      return { version: String(j.tag_name).replace(/^v/, ''), notes: String(j.body || ''), url: j.html_url, apk: apk ? apk.browser_download_url : j.html_url };
    } catch (e2) { throw new Error((e1 && e1.message) || (e2 && e2.message) || 'нет ответа'); }
  }
}
async function checkUpdate(manual) {
  if (!isVer(appVer)) { if (manual) toast(P.App ? 'Не удалось узнать версию приложения' : 'Проверка обновлений работает в приложении на телефоне'); return; }
  if (updBusy || (!manual && Date.now() - updAt < 10 * 60000)) return;
  updBusy = true;
  if (manual) { const t = Sheet.top(); if (t && t.kind === 'about') Sheet.show(); }
  try {
    const r = await latestRelease();
    updAt = Date.now();
    // старые релизы с номерами-датами (до версий 1.x.x) не считаются
    upd = isVer(r.version) && verCmp(r.version, appVer) > 0 ? r : null;
    if (manual) toast(upd ? 'Вышла версия ' + r.version : 'У тебя последняя версия — ' + appVer);
  } catch (e) {
    if (manual) toast('Не получилось проверить обновления: ' + ((e && e.message) || e) + '. Есть интернет?');
  } finally { updBusy = false; }
  renderUpdate();
  const t = Sheet.top(); if (t && t.kind === 'about') Sheet.show();
}
// Обновить: приложение само скачивает APK и передаёт его установщику Android (UpdaterPlugin).
// Без нативного плагина (браузер, старая сборка) — запасной путь: скачать в браузере.
let updPhase = '', updPct = 0, updListen = false, allowPending = false;
function setUpd(phase, pct) {
  updPhase = phase; updPct = pct || 0;
  renderUpdate();
  const t = Sheet.top(); if (t && (t.kind === 'about' || t.kind === 'whatsnew')) Sheet.show();
}
// Значок GitHub (для кнопок «Через GitHub»)
function ghIcon() {
  const w = document.createElement('span');
  w.innerHTML = '<svg class="gh-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 015.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56C20.21 21.38 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/></svg>';
  return w.firstChild;
}
function downloadInBrowser() {
  if (!upd) return;
  openExternal(upd.apk);
  toast('Открываю GitHub — файл скачается в браузере. Когда загрузится, открой его и нажми «Установить». Данные сохранятся.');
}
async function downloadUpdate() {
  if (!upd) return;
  const U = P.Updater;
  if (!U) { buzz('m'); downloadInBrowser(); return; }
  if (updPhase === 'download') return;
  // Первый раз Android должен разрешить «Моему плану» устанавливать приложения
  try { const c = await U.canInstall(); if (!c.allowed) { Sheet.open(viewAllowInstall()); return; } } catch (e) {}
  if (!updListen) {
    updListen = true;
    U.addListener('progress', (p) => { if (updPhase === 'download' && p.percent !== updPct) setUpd('download', p.percent); });
    U.addListener('status', (s) => {
      if (s.status === 'confirm') setUpd('install');
      else if (s.status === 'failed') { setUpd('error'); toast('Установка не завершилась' + (s.message ? ': ' + s.message : '') + '. Можно попробовать ещё раз.'); }
    });
  }
  buzz('m'); setUpd('download', 0);
  try {
    await U.downloadAndInstall({ url: upd.apk });
    if (updPhase === 'download') setUpd('install');
  } catch (e) {
    setUpd('error');
    toast('Не получилось скачать: ' + ((e && e.message) || e));
  }
}
// Короткая шторка: что сделать в настройках — одной строкой, две кнопки рядом (без мелких ссылок у края экрана)
function viewAllowInstall() {
  return {
    kind: 'allow',
    render: () => h('div', null, sheetHead('Разреши обновления'),
      h('p', { class: 'allow-t', text: 'Один раз разреши «Моему плану» устанавливать приложения — тогда обновления будут ставиться прямо отсюда.' }),
      h('div', { class: 'allow-steps' }, h('b', { text: 'Настройки' }), ' → включи «Разрешить из этого источника» → вернись назад'),
      h('div', { class: 'btns allow-btns' },
        h('button', { class: 'btn', onclick: () => { allowPending = true; P.Updater.openInstallSettings().catch(() => { allowPending = false; toast('Не получилось открыть настройки'); }); } }, 'Открыть настройки'),
        h('button', { class: 'btn sec gh-btn', onclick: () => { Sheet.close(); downloadInBrowser(); } }, ghIcon(), 'Через GitHub')))
  };
}
// Вернулись из настроек: если разрешили — сразу обновляем
async function afterAllow() {
  if (!allowPending || !P.Updater) return;
  allowPending = false;
  try {
    const c = await P.Updater.canInstall();
    if (c.allowed) { if (Sheet.top() && Sheet.top().kind === 'allow') Sheet.close(); downloadUpdate(); }
    else toast('Разрешение не включено. Без него можно скачать через GitHub.');
  } catch (e) {}
}
// Кнопки обновления (на плашке и в «О приложении») — в зависимости от этапа
function updActions(withNews) {
  if (updPhase === 'download') return h('div', { class: 'upd-prog' },
    h('div', { class: 'upd-bar' }, h('i', { style: 'width:' + Math.max(3, updPct) + '%' })),
    h('span', { text: updPct >= 0 ? 'Скачиваю… ' + updPct + '%' : 'Скачиваю…' }));
  if (updPhase === 'install') return h('div', { class: 'upd-prog' },
    h('span', { text: 'Подтверди установку в окне Android — приложение перезапустится уже новым.' }),
    h('button', { class: 'link-btn', style: 'color:var(--a2);margin:6px 0 0', onclick: downloadUpdate }, 'Окно не появилось? Ещё раз'));
  return h('div', null,
    h('div', { class: 'btns' },
      h('button', { class: 'btn', onclick: downloadUpdate }, updPhase === 'error' ? 'Повторить' : 'Обновить'),
      withNews ? h('button', { class: 'btn sec', onclick: () => Sheet.open(viewWhatsNew()) }, 'Что нового') : h('button', { class: 'btn sec gh-btn', onclick: downloadInBrowser }, ghIcon(), 'Через GitHub')),
    updPhase === 'error' && withNews ? h('button', { class: 'link-btn', style: 'color:var(--mut);margin:8px 0 0', onclick: downloadInBrowser }, ghIcon(), 'Скачать через GitHub') : null);
}
function renderUpdate() {
  const c = $('updCard'); if (!c) return;
  const show = !!upd && (S.cfg.updSkip !== upd.version || !!updPhase);
  c.classList.toggle('hide', !show);
  c.innerHTML = '';
  if (!show) return;
  append(c, [
    h('div', { class: 'upd-row' }, h('span', { class: 'upd-ic', text: '🎉' }),
      h('div', { class: 't' }, h('b', { text: 'Вышла версия ' + upd.version }), h('small', { text: 'У тебя ' + appVer + ' · данные сохранятся' })),
      updPhase ? null : h('button', { class: 'icon-btn', 'aria-label': 'Напомнить позже', onclick: () => {
        S.cfg.updSkip = upd.version; save(); renderUpdate(); buzz('l');
        toast('Хорошо. Обновиться можно в «Профиль → О приложении».');
      } }, icon(IC.x))),
    updActions(true)
  ]);
}
function viewWhatsNew() {
  return {
    kind: 'whatsnew',
    render: () => h('div', null, sheetHead('Версия ' + upd.version),
      h('div', { class: 'whatsnew' }, noteBody(upd.notes.replace(/\r/g, '').replace(/\*\*/g, ''))),
      updActions(false))
  };
}
// Блок в «О приложении»: версия, проверка и обновление
function updateBlock() {
  return h('div', { class: 'upd-about' },
    h('div', { class: 'sec-t', text: 'Обновления' }),
    upd ? h('div', { class: 'msg', style: 'margin-top:4px' }, 'Вышла версия ' + upd.version + '.', updActions(false))
      : h('p', { class: 'mut', style: 'font-size:14px;margin:4px 0 0', text: appVer ? 'Установлена версия ' + appVer + '. Приложение само проверяет обновления при каждом запуске.' : 'Проверка обновлений работает в приложении на телефоне.' }),
    upd ? null : h('button', { class: 'btn sec full', onclick: () => checkUpdate(true) }, updBusy ? 'Проверяю…' : 'Проверить обновления'));
}

// Перерисовываем только видимую вкладку; остальные помечаем и обновим при переходе на них
const TAB_RENDER = [() => renderToday(), () => renderFood(), () => { renderWeight(); renderStats(); }, () => renderProfile()];
const tabDirty = [false, false, false, false];
function renderAll() {
  renderDateNav();
  for (let i = 0; i < 4; i++) { if (i === cur) { tabDirty[i] = false; TAB_RENDER[i](); } else tabDirty[i] = true; }
}

/* =================== Привязка событий =================== */
let onResume = () => {};
function bind() {
  document.querySelectorAll('#nv .tab').forEach((b) => { b.onclick = () => { buzz('l'); go(+b.getAttribute('data-t')); }; });
  $('fab').onclick = () => openAdd(mealByTime());
  [].forEach.call($('fTabs').children, (b) => { b.onclick = () => setFTab(+b.getAttribute('data-f')); });
  $('qF').onclick = () => openAdd(mealByTime());
  $('qW').onclick = () => Sheet.open(viewWeight());
  $('scrim').onclick = () => Sheet.tryClose();
  document.addEventListener('focusin', (e) => { const t = e.target; if (t.matches && t.matches('input:not([type=file]),textarea') && !t.closest('#sheet')) document.body.classList.add('typing'); });
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!a || !a.matches || !a.matches('input,textarea')) document.body.classList.remove('typing'); }, 50));
  // набранный текст в формах (кроме поиска и количества) считается несохранённым
  $('sheetBody').addEventListener('input', (e) => { const t = e.target; if (t.type !== 'search' && !t.closest('.qty,.stepper')) Sheet.dirty = true; });
  swipeToClose($('sheet'));

  $('stCard').onclick = (e) => { if (e.target.closest('#stConnect')) return; buzz('l'); Sheet.open(viewSteps()); };
  $('stConnect').onclick = (e) => { e.stopPropagation(); Sheet.open(viewHealth()); };

  // На «Прогрессе» нет переключателя дат — вес и талия здесь всегда за сегодня
  $('pW').onclick = () => Sheet.open(viewMeasure('w', tk()));
  $('pT').onclick = () => Sheet.open(viewMeasure('t', tk()));
  $('pHist').onclick = () => { buzz('l'); Sheet.open(viewHistory('w')); };
  [].forEach.call($('wRange').children, (b) => { b.onclick = () => { S.cfg.wRange = +b.getAttribute('data-v'); save(); buzz('l'); renderWeight(); }; });

  $('bgFile').onchange = function () { const f = this.files && this.files[0]; if (f) pickBg(f); };
  $('imFile').onchange = function () {
    const f = this.files && this.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { if (importText(rd.result) && !$('onb').classList.contains('hide')) { $('onb').classList.add('hide'); renderAll(); } };
    rd.onerror = () => bm('Не получилось прочитать файл.', true);
    rd.readAsText(f);
  };

  let ticking = false;
  window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); }, { passive: true });
  let lastDay = tk();
  // Полночь: перейти на новый день, но не посреди открытой шторки (иначе запись уйдёт не в тот день)
  const dayCheck = () => { if (tk() !== lastDay && !Sheet.isOpen()) { if (D === lastDay) D = tk(); lastDay = tk(); actTodayKnown = activeDay(tk()); renderAll(); scheduleStreakRem(); } };
  setInterval(dayCheck, 60000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); else if (!P.App) onResume(); });
  onResume = () => { dayCheck(); renderAll(); hcSync(false); scheduleStreakRem(); checkUpdate(false); afterAllow(); };
  window.addEventListener('resize', () => { if (cur === 2) { renderChart(); renderStats(); } });
}
// Смахнуть шторку вниз. Направление решается по первому движению пальца:
// вниз, когда шторка прокручена до самого верха, — тянем шторку (и не даём браузеру ничего листать);
// иначе — обычная прокрутка содержимого шторки. Раньше оба действия шли одновременно, отсюда рывки.
function swipeToClose(sh) {
  let y0 = null, x0 = 0, dy = 0, mode = '';
  sh.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('input,textarea,.mealsel,.fchips,.st-range,.sctl,.sdial,.wheel')) { y0 = null; return; }
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; mode = '';
  }, { passive: true });
  sh.addEventListener('touchmove', (e) => {
    if (y0 === null) return;
    const t = e.touches[0], ddy = t.clientY - y0, ddx = t.clientX - x0;
    if (!mode) {
      if (Math.abs(ddy) < 6 && Math.abs(ddx) < 6) return;
      mode = ddy > 0 && Math.abs(ddy) > Math.abs(ddx) && sh.scrollTop <= 0 ? 'drag' : 'scroll';
      if (mode === 'drag') { y0 = t.clientY; sh.style.transition = 'none'; }
    }
    if (mode !== 'drag') return;
    if (e.cancelable) e.preventDefault();
    dy = Math.max(0, t.clientY - y0);
    sh.style.transform = 'translateY(' + dy + 'px)';
  }, { passive: false });
  const end = () => {
    if (mode === 'drag') { sh.style.transition = ''; if (dy > 90) Sheet.tryClose(); else sh.style.transform = ''; }
    y0 = null; mode = ''; dy = 0;
  };
  sh.addEventListener('touchend', end);
  sh.addEventListener('touchcancel', end);
}
function bindNative() {
  if (P.App) {
    P.App.addListener('backButton', () => {
      if (!$('onb').classList.contains('hide')) { if (onbBack) onbBack(); return; }
      if (Sheet.isOpen()) Sheet.tryBack();
      else if (cur !== 0) go(0);
      else if (D !== tk()) setDate(tk());
      else P.App.minimizeApp();
    });
    P.App.addListener('resume', () => { onResume(); });
    P.App.addListener('pause', () => { flushSave(); });
    P.App.getInfo().then((i) => { $('ver').textContent = 'Мой план ' + i.version; appVer = String(i.version || ''); checkUpdate(false); }).catch(() => {});
  }
  if (P.LocalNotifications) P.LocalNotifications.addListener('localNotificationActionPerformed', (a) => {
    const ex = a && a.notification && a.notification.extra;
    handleNotifTap(ex && ex.go);
  });
}

/* =================== Запуск =================== */
async function boot() {
  const raw = readLocal();
  let had = !!raw, localObj = null;
  if (raw) { try { localObj = JSON.parse(raw); S = normalize(localObj); } catch (e) {} }
  actTodayKnown = activeDay(tk());
  bind();
  loadBg();
  applyTheme();
  requestAnimationFrame(() => requestAnimationFrame(renderAll));
  $('s0').classList.add('enter');
  enterTmr = setTimeout(() => $('s0').classList.remove('enter'), 1000);
  bindNative();
  const nraw = await loadNative();
  if (nraw && nraw !== raw) {
    // Берём более свежую копию: localStorage пишется мгновенно, Preferences — чуть позже
    try {
      const nObj = JSON.parse(nraw);
      const lts = (localObj && +localObj.ts) || 0, nts = +nObj.ts || 0;
      if (!localObj || nts > lts) { S = normalize(nObj); had = true; actTodayKnown = activeDay(tk()); applyTheme(); renderAll(); }
      else { pendingRaw = raw; flushSave(); } // в localStorage свежее — догоняем Preferences
    } catch (e) {}
  }
  if (had && (!raw || raw.indexOf('"v":2') < 0)) save(); // сохранить в новом формате
  actTodayKnown = activeDay(tk());
  if (dayHasEntries(tk()) && !S.act[tk()]) save(); // сегодняшние записи — в журнал серии сразу
  if (!S.onb) onboarding();
  else setupNotif(false);
  hcSync(false);
}
boot();
})();
