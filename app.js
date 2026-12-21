// Таможня.Расчёт — Калькулятор растаможки и пригона авто 2026
// Учитывает: порог 117,68 кВт (58,84 кВт EV/посл.гибрид), параллельные гибриды, спред перевода, сравнение с РФ, каталог 18 проходных авто
(() => {
  const KW_PER_HP = 0.73549875;
  const ICE_KW_LIMIT = 117.68;
  const EV_KW_LIMIT = 58.84;

  const rates = {
    EUR: 104.5,
    USD: 96.2,
    CNY: 13.45,
    JPY: 0.63,
    KRW: 0.068,
    RUB: 1.0,
    date: 'базовый курс'
  };

  const COUNTRY_PRESETS = {
    cn: { cur: 'CNY', delivery: 220000, broker: 115000, commission: 70000 },
    kr: { cur: 'KRW', delivery: 240000, broker: 115000, commission: 80000 },
    jp: { cur: 'JPY', delivery: 210000, broker: 105000, commission: 60000 },
    eu: { cur: 'EUR', delivery: 320000, broker: 130000, commission: 90000 }
  };

  const CAR_PRESETS = [
    { id: 'seltos', name: 'Kia Seltos 2.0', country: 'kr', price: 18500000, cur: 'KRW', age: 'mid', fuel: 'ice', cc: 1999, power: 149, unit: 'hp', elecKw: 0, rfPrice: 2850000, tag: 'Льгота 5 200 ₽', comm: false },
    { id: 'cx5', name: 'Mazda CX-5 2.0', country: 'cn', price: 118000, cur: 'CNY', age: 'mid', fuel: 'ice', cc: 1998, power: 155, unit: 'hp', elecKw: 0, rfPrice: 3150000, tag: 'Льгота 5 200 ₽', comm: false },
    { id: 'vag15', name: 'VW 1.5 TSI (118 кВт)', country: 'cn', price: 128000, cur: 'CNY', age: 'new', fuel: 'ice', cc: 1498, power: 118, unit: 'kw', elecKw: 0, rfPrice: 3250000, tag: 'Ловушка >117,68 кВт', comm: true },
    { id: 'rav4', name: 'Toyota RAV4 2.0 (CN)', country: 'cn', price: 138000, cur: 'CNY', age: 'mid', fuel: 'ice', cc: 1987, power: 171, unit: 'hp', elecKw: 0, rfPrice: 3650000, tag: '171 л.с. · ком. утиль', comm: true },
    { id: 'camry_hyb', name: 'Toyota Camry Hybrid', country: 'cn', price: 145000, cur: 'CNY', age: 'mid', fuel: 'parallel', cc: 1987, power: 152, unit: 'hp', elecKw: 38, rfPrice: 3900000, tag: 'ДВС+Электро >117 кВт', comm: true },
    { id: 'zeekr', name: 'Zeekr 001 EV', country: 'cn', price: 225000, cur: 'CNY', age: 'new', fuel: 'ev', cc: 0, power: 272, unit: 'hp', elecKw: 0, rfPrice: 6100000, tag: 'Электро · НДС 20%', comm: true }
  ];

  // 18 реальных проходных импортных авто <= 117.68 кВт (58.84 кВт для посл. гибрида)
  const PASSABLE_CATALOG = [
    { name: 'Kia Seltos 2.0 (G4NH)', country: 'kr', age: 'mid', fuel: 'ice', cc: 1999, kw: 109.6, hp: 149, price: 18500000, cur: 'KRW', rf: 2850000 },
    { name: 'Hyundai Avante / Elantra 1.6', country: 'kr', age: 'mid', fuel: 'ice', cc: 1598, kw: 90.5, hp: 123, price: 15800000, cur: 'KRW', rf: 2350000 },
    { name: 'Kia K3 1.6 (Smartstream)', country: 'kr', age: 'mid', fuel: 'ice', cc: 1598, kw: 90.5, hp: 123, price: 14500000, cur: 'KRW', rf: 2200000 },
    { name: 'Hyundai Kona 2.0', country: 'kr', age: 'mid', fuel: 'ice', cc: 1999, kw: 109.6, hp: 149, price: 17900000, cur: 'KRW', rf: 2750000 },
    { name: 'Kia Soul 1.6 (G4FG)', country: 'kr', age: 'mid', fuel: 'ice', cc: 1591, kw: 90.5, hp: 123, price: 14900000, cur: 'KRW', rf: 2250000 },
    { name: 'Mazda CX-5 2.0 (SkyActiv CN)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1998, kw: 114.0, hp: 155, price: 118000, cur: 'CNY', rf: 3150000 },
    { name: 'Mazda 3 Axela 2.0 (CN)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1998, kw: 116.0, hp: 158, price: 89000, cur: 'CNY', rf: 2550000 },
    { name: 'Toyota Corolla 1.5 (CN)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1490, kw: 89.0, hp: 121, price: 78000, cur: 'CNY', rf: 2250000 },
    { name: 'Skoda Karoq 1.4 TSI (110 кВт)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 96000, cur: 'CNY', rf: 2650000 },
    { name: 'Audi A3L / Q2L 1.4 TFSI (110 кВт)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 132000, cur: 'CNY', rf: 3150000 },
    { name: 'VW Bora / Lavida 1.5 (атмо)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1498, kw: 83.0, hp: 113, price: 74000, cur: 'CNY', rf: 2150000 },
    { name: 'Geely Coolray / Binyue 1.5 (атмо)', country: 'cn', age: 'mid', fuel: 'ice', cc: 1499, kw: 93.0, hp: 126, price: 68000, cur: 'CNY', rf: 2050000 },
    { name: 'Honda Stepwgn 1.5 Turbo', country: 'jp', age: 'mid', fuel: 'ice', cc: 1496, kw: 110.3, hp: 150, price: 2450000, cur: 'JPY', rf: 2950000 },
    { name: 'Honda Freed 1.5 (L15B)', country: 'jp', age: 'mid', fuel: 'ice', cc: 1496, kw: 95.0, hp: 129, price: 1650000, cur: 'JPY', rf: 2150000 },
    { name: 'Honda Vezel 1.5 (атмо)', country: 'jp', age: 'mid', fuel: 'ice', cc: 1496, kw: 87.0, hp: 118, price: 1950000, cur: 'JPY', rf: 2450000 },
    { name: 'Honda Fit 1.5 (GR1)', country: 'jp', age: 'mid', fuel: 'ice', cc: 1496, kw: 87.0, hp: 118, price: 1250000, cur: 'JPY', rf: 1750000 },
    { name: 'Toyota Yaris Cross 1.5', country: 'jp', age: 'mid', fuel: 'ice', cc: 1490, kw: 88.0, hp: 120, price: 1850000, cur: 'JPY', rf: 2350000 },
    { name: 'Subaru Impreza 1.6 AWD', country: 'jp', age: 'mid', fuel: 'ice', cc: 1599, kw: 85.0, hp: 115, price: 1420000, cur: 'JPY', rf: 1980000 }
  ];

  const state = {
    country: 'cn',
    age: 'mid',
    fuel: 'ice',
    purpose: 'personal',
    activePreset: 'cx5',
    catFilter: 'all',
    catQuery: ''
  };

  let lastCalc = null;
  let history = [];
  try { history = JSON.parse(localStorage.getItem('customs2026_hist') || '[]'); } catch (e) {}

  function rub(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.showPopover?.();
    t.classList.add('visible');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.classList.remove('visible'); t.hidePopover?.(); }, 2200);
  }

  async function fetchCbrRates(notify = false) {
    try {
      const res = await fetch('https://www.cbr-xml-daily.ru/daily_json.js');
      if (!res.ok) throw new Error('cbr err');
      const data = await res.json();
      const v = data.Valute;
      if (v.EUR) rates.EUR = v.EUR.Value / v.EUR.Nominal;
      if (v.USD) rates.USD = v.USD.Value / v.USD.Nominal;
      if (v.CNY) rates.CNY = v.CNY.Value / v.CNY.Nominal;
      if (v.JPY) rates.JPY = v.JPY.Value / v.JPY.Nominal;
      if (v.KRW) rates.KRW = v.KRW.Value / v.KRW.Nominal;
      rates.date = (data.Date || '').slice(0, 10);
      renderRates();
      calculate();
      renderCatalog();
      renderShowcase();
      if (notify) showToast('Курсы ЦБ РФ обновлены');
    } catch (e) {
      renderRates();
      if (notify) showToast('Используются сохранённые курсы');
    }
  }

  function renderRates() {
    $('rateDate').textContent = rates.date === 'базовый курс' ? 'Используются базовые курсы' : 'Курсы ЦБ РФ на ' + rates.date;
    $('ratesButton').querySelector('span').textContent = '¥ ' + rates.CNY.toFixed(2).replace('.', ',') + ' ₽';
    document.getElementById('ratesStrip').innerHTML = `
      <span>EUR <strong>${rates.EUR.toFixed(1)}</strong></span>
      <span>USD <strong>${rates.USD.toFixed(1)}</strong></span>
      <span>CNY <strong>${rates.CNY.toFixed(2)}</strong></span>
      <span>1000 KRW <strong>${(rates.KRW * 1000).toFixed(2)}</strong></span>
      <span>100 JPY <strong>${(rates.JPY * 100).toFixed(1)}</strong></span>
    `;
  }

  function calcClearanceFee(priceRub) {
    if (priceRub <= 200000) return 1067;
    if (priceRub <= 450000) return 2134;
    if (priceRub <= 1200000) return 4269;
    if (priceRub <= 2700000) return 11746;
    if (priceRub <= 4200000) return 16524;
    if (priceRub <= 5500000) return 21344;
    if (priceRub <= 7000000) return 27540;
    return 30000;
  }

  function calcDuty(priceEur, age, fuel, cc, hp) {
    if (fuel === 'ev') {
      const priceRub = priceEur * rates.EUR;
      const baseDuty = priceRub * 0.15;
      let excisePerHp = 0;
      if (hp > 90 && hp <= 150) excisePerHp = 61;
      else if (hp <= 200) excisePerHp = 583;
      else if (hp <= 300) excisePerHp = 955;
      else if (hp <= 400) excisePerHp = 1628;
      else if (hp <= 500) excisePerHp = 1685;
      else if (hp > 500) excisePerHp = 1740;
      const excise = hp * excisePerHp;
      const vat = (priceRub + baseDuty + excise) * 0.20;
      return { dutyRub: baseDuty + excise + vat, note: 'Пошлина 15% + акциз + НДС 20%' };
    }

    let dutyEur = 0;
    let note = '';
    if (age === 'new') {
      const brackets = [
        [8500, 0.54, 2.5], [16700, 0.48, 3.5], [42300, 0.48, 5.5],
        [84500, 0.48, 7.5], [169000, 0.48, 15.0], [Infinity, 0.48, 20.0]
      ];
      for (const [maxEur, pct, minPerCc] of brackets) {
        if (priceEur <= maxEur) {
          dutyEur = Math.max(priceEur * pct, cc * minPerCc);
          note = `${Math.round(pct * 100)}%, мин. ${minPerCc} €/см³`;
          break;
        }
      }
    } else if (age === 'mid') {
      let rate = 3.6;
      if (cc <= 1000) rate = 1.5;
      else if (cc <= 1500) rate = 1.7;
      else if (cc <= 1800) rate = 2.5;
      else if (cc <= 2300) rate = 2.7;
      else if (cc <= 3000) rate = 3.0;
      dutyEur = cc * rate;
      note = `${rate} €/см³ × ${cc} см³`;
    } else {
      let rate = 5.7;
      if (cc <= 1000) rate = 3.0;
      else if (cc <= 1500) rate = 3.2;
      else if (cc <= 1800) rate = 3.5;
      else if (cc <= 2300) rate = 4.8;
      else if (cc <= 3000) rate = 5.0;
      dutyEur = cc * rate;
      note = `${rate} €/см³ × ${cc} см³`;
    }
    return { dutyRub: dutyEur * rates.EUR, note };
  }

  function calcUtilization2026(age, fuel, cc, totalKw, totalHp, purpose) {
    const BASE = 20000;
    const isNew = age === 'new';
    const isEvLimit = fuel === 'ev' || fuel === 'series';
    const kwLimit = isEvLimit ? EV_KW_LIMIT : ICE_KW_LIMIT;
    const hpLimit = isEvLimit ? 80 : 160;

    let commCoeff = 45.0;
    if (isEvLimit) {
      commCoeff = isNew ? 45.0 : 75.0;
    } else if (cc <= 1000) {
      commCoeff = isNew ? 12.0 : 28.5;
    } else if (cc <= 2000) {
      if (totalHp <= 190) commCoeff = isNew ? 45.0 : 74.64;
      else if (totalHp <= 220) commCoeff = isNew ? 47.64 : 79.2;
      else commCoeff = isNew ? 50.4 : 84.0;
    } else if (cc <= 3000) {
      commCoeff = isNew ? 112.5 : 170.2;
    } else if (cc <= 3500) {
      commCoeff = isNew ? 129.2 : 197.8;
    } else {
      commCoeff = isNew ? 164.5 : 216.2;
    }
    const commercialAmount = Math.round(BASE * commCoeff);
    const prefAmount = isNew ? 3400 : 5200;

    const kwRounded = Math.round(totalKw * 1000) / 1000;
    const eligiblePref = purpose === 'personal' && kwRounded <= kwLimit && (isEvLimit || cc <= 3000);

    if (eligiblePref) {
      const isBorderline = !isEvLimit && kwRounded >= 116.0;
      return {
        amount: prefAmount,
        isCommercial: false,
        isBorderline,
        commercialAmount,
        kwLimit,
        hpLimit,
        reason: isEvLimit
          ? `Проходит по льготе (${kwRounded.toFixed(2)} кВт ≤ 58,84 кВт)`
          : `Проходит по льготе (${kwRounded.toFixed(2)} кВт ≤ 117,68 кВт, объём ≤ 3,0 л)`
      };
    }

    const reason = purpose !== 'personal'
      ? 'Коммерческий утильсбор — ввоз для перепродажи или на юрлицо'
      : kwRounded > kwLimit
        ? `Коммерческий утильсбор — суммарно ${kwRounded.toFixed(2)} кВт (${totalHp.toFixed(1)} л.с.) превышает лимит ${kwLimit} кВт!`
        : `Коммерческий утильсбор — объём ${cc} см³ превышает 3,0 л`;

    return {
      amount: commercialAmount,
      isCommercial: true,
      isBorderline: false,
      commercialAmount,
      prefAmount,
      kwLimit,
      hpLimit,
      reason
    };
  }

  const $ = id => document.getElementById(id);
  const models = [
    ['cx5', 'Mazda CX-5'], ['seltos', 'Kia Seltos'],
    ['rav4', 'Toyota RAV4'], ['zeekr', 'Zeekr 001']
  ].map(([id, title]) => ({ ...CAR_PRESETS.find(v => v.id === id), title }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let slide = 0;

  // Use the same duty and utilization rules for examples and the live estimate.
  function estimate(item) {
    const defaults = COUNTRY_PRESETS[item.country];
    const car = item.price * rates[item.cur];
    const kw = item.kw ?? (item.unit === 'kw' ? item.power : item.power * KW_PER_HP) + (item.elecKw || 0);
    const hp = kw / KW_PER_HP;
    const duty = calcDuty(car / rates.EUR, item.age, item.fuel, item.cc, hp).dutyRub;
    const customs = duty + calcClearanceFee(car);
    const util = calcUtilization2026(item.age, item.fuel, item.cc, kw, hp, 'personal').amount;
    const extras = defaults.delivery + defaults.broker + defaults.commission + car * 0.03;
    return { car, customs, util, extras, total: car + customs + util + extras };
  }

  function origin(v) {
    return v.country === 'kr' ? 'Авто из Кореи' : 'Авто из Китая';
  }

  function specs(v) {
    return [v.age === 'mid' ? '3–5 лет' : 'До 3 лет',
      v.cc ? (v.cc / 1000).toFixed(1).replace('.', ',') + ' л' : 'Электро',
      v.power + ' л.с.'].join('<i></i>');
  }

  function summary(v) {
    const e = estimate(v);
    return `<dl>
      <div><dt>Автомобиль</dt><dd>${rub(e.car)}</dd></div>
      <div><dt>Пошлина и сбор</dt><dd>${rub(e.customs)}</dd></div>
      <div><dt>Утильсбор</dt><dd>${rub(e.util)}</dd></div>
      <div><dt>Доставка и услуги</dt><dd>${rub(e.extras)}</dd></div>
      <div><dt>Итого под ключ</dt><dd>${rub(e.total)}</dd></div>
    </dl>`;
  }

  function renderExample() {
    const v = models[slide];
    $('origin').textContent = origin(v);
    $('heroTitle').textContent = v.title;
    $('specs').innerHTML = specs(v);
    const price = (estimate(v).total / 1e6).toFixed(2).replace('.', ',');
    $('heroPrice').innerHTML = `от ${price} млн ₽ <span>под ключ</span>`;
    $('index').textContent = '0' + (slide + 1);
    $('hero').style.setProperty('--slide', slide);
    $('exampleDialogTitle').textContent = v.title;
    $('sampleCost').innerHTML = summary(v);
  }

  function renderShowcase() {
    renderExample();
    models.forEach((v, i) => {
      const row = $('showcase').children[i];
      if (row) {
        row.querySelector('.estimate').innerHTML = summary(v);
        return;
      }
      const section = document.createElement('article');
      section.className = 'story';
      section.innerHTML = `<div class="photo"><img src="images/${v.id}.webp" loading="lazy" alt="${v.title}" width="1536" height="1024"></div>
        <div class="story-copy">
          <div class="eyebrow">${origin(v)}</div><h3>${v.title}</h3>
          <div class="specs">${specs(v)}</div>
          <div class="estimate">${summary(v)}</div>
          <button class="btn-secondary">В калькулятор ${$('next').innerHTML}</button>
        </div>`;
      section.querySelector('button').onclick = () => selectSlide(i, true);
      $('showcase').appendChild(section);
    });
  }

  function goToCalc() {
    const target = matchMedia('(max-width: 900px)').matches ? $('calculator') : $('calcTop');
    target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  }

  function selectSlide(n, scroll = false) {
    const previous = slide;
    slide = (n + models.length) % models.length;
    const v = models[slide];
    if (slide !== previous) {
      const img = new Image();
      img.src = 'images/' + v.id + '.webp';
      img.alt = v.title;
      img.onload = () => {
        if (models[slide] !== v) return;
        const old = $('landscape').lastElementChild;
        $('landscape').appendChild(img);
        if (reduced.matches) old.remove();
        else img.animate([{opacity: 0, transform: 'scale(1.045)'}, {opacity: 1, transform: 'scale(1)'}],
          {duration: 520, easing: 'ease-out'}).finished.then(() => old.remove());
      };
      if (!reduced.matches) $('heroCopy').animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], 350);
    }
    renderExample();
    loadVehicleIntoCalc(v);
    renderPresets();
    if (scroll) goToCalc();
  }

  function bindShowcase() {
    $('prev').onclick = () => selectSlide(slide - 1);
    $('next').onclick = () => selectSlide(slide + 1);
    $('reset').onclick = () => selectSlide(slide);
    $('example').onclick = () => $('exampleDialog').showModal();
    $('loadSample').onclick = () => { $('exampleDialog').close(); selectSlide(slide, true); };
    $('hero').onkeydown = e => {
      if (e.key === 'ArrowLeft') selectSlide(slide - 1);
      if (e.key === 'ArrowRight') selectSlide(slide + 1);
    };
    let start;
    $('hero').ontouchstart = e => { start = e.touches[0]; };
    $('hero').ontouchend = e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) selectSlide(slide + (dx > 0 ? -1 : 1));
      start = null;
    };
    $('ratesButton').onclick = () => $('rates').showModal();
    $('savedButton').onclick = () => $('saved').showModal();
    $('result').onclick = () => {
      $('receipt').showModal();
      $('receipt').scrollTop = 0;
    };
    document.querySelectorAll('dialog').forEach(d => {
      d.querySelector('.close').onclick = () => d.close();
      d.onclick = e => {
        const rect = d.getBoundingClientRect();
        if (e.target === d && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) d.close();
      };
    });
    function menu(open) {
      $('nav').classList.toggle('open', open);
      $('mobileMenu').setAttribute('aria-expanded', open);
    }
    $('mobileMenu').onclick = () => menu(!$('nav').classList.contains('open'));
    document.addEventListener('click', e => { if (!e.target.closest('#mobileMenu')) menu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
    $('carPrice').addEventListener('input', ({target}) => {
      const left = target.value.slice(0, target.selectionStart).replace(/\D/g, '').length;
      const digits = target.value.replace(/\D/g, '').slice(0, 12);
      target.value = digits ? Number(digits).toLocaleString('ru-RU') : '';
      let pos = 0;
      for (let count = 0; count < left && pos < target.value.length; pos++) {
        if (/\d/.test(target.value[pos])) count++;
      }
      target.setSelectionRange(pos, pos);
    });
    if ('IntersectionObserver' in window && !reduced.matches) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0.08 });
      document.querySelectorAll('.story').forEach(row => observer.observe(row));
    }
  }

  function calculate() {
    const rawPrice = Math.max(0, Number($('carPrice').value.replace(/\s/g, '')) || 0);
    const cur = document.getElementById('currency').value;
    const cc = state.fuel === 'ev' ? 0 : Math.max(500, Number(document.getElementById('engineCc').value) || 1500);
    const pVal = Math.max(1, Number(document.getElementById('powerVal').value) || 150);
    const pUnit = document.getElementById('powerUnit').value;
    const elecKw = state.fuel === 'parallel' ? Math.max(0, Number(document.getElementById('elecKw').value) || 0) : 0;
    const incExtras = document.getElementById('includeExtras').checked;

    const baseKw = pUnit === 'kw' ? pVal : pVal * KW_PER_HP;
    const totalKw = baseKw + elecKw;
    const totalHp = totalKw / KW_PER_HP;

    const limText = (state.fuel === 'ev' || state.fuel === 'series') ? '58,84' : '117,68';
    if (state.fuel === 'parallel') {
      document.getElementById('powerConvertHint').textContent = `ДВС ${baseKw.toFixed(1)} кВт + электро ${elecKw} кВт = ${totalKw.toFixed(2)} кВт (${totalHp.toFixed(1)} л.с.)`;
    } else {
      document.getElementById('powerConvertHint').textContent = pUnit === 'kw'
        ? `= ${totalHp.toFixed(2)} л.с. (лимит ФТС: ровно ${limText} кВт)`
        : `= ${baseKw.toFixed(2)} кВт (ФТС считает строго по кВт в инвойсе/каталоге)`;
    }

    document.getElementById('extrasInputs').classList.toggle('disabled', !incExtras);

    const priceRub = rawPrice * (rates[cur] || 1);
    const priceEur = priceRub / rates.EUR;
    const clearance = calcClearanceFee(priceRub);
    const duty = calcDuty(priceEur, state.age, state.fuel, cc, totalHp);
    const util = calcUtilization2026(state.age, state.fuel, cc, totalKw, totalHp, state.purpose);

    const spreadPct = incExtras && cur !== 'RUB' ? Math.max(0, Number(document.getElementById('bankSpreadPct').value) || 0) : 0;
    const bankFee = priceRub * (spreadPct / 100);
    const delivery = incExtras ? Math.max(0, Number(document.getElementById('costDelivery').value) || 0) : 0;
    const broker = incExtras ? Math.max(0, Number(document.getElementById('costBroker').value) || 0) : 0;
    const commission = incExtras ? Math.max(0, Number(document.getElementById('costCommission').value) || 0) : 0;
    const logisticsTotal = bankFee + delivery + broker + commission;

    const total = priceRub + clearance + duty.dutyRub + util.amount + logisticsTotal;
    lastCalc = { rawPrice, cur, priceRub, cc, hp: totalHp, kw: totalKw, fuel: state.fuel, clearance, dutyRub: duty.dutyRub, dutyNote: duty.note, util, spreadPct, bankFee, logisticsTotal, delivery, broker, commission, total };

    const valid = rawPrice > 0 && $('powerVal').valueAsNumber > 0 &&
      (state.fuel === 'ev' || $('engineCc').valueAsNumber >= 500);
    $('liveTotal').textContent = valid ? rub(total) : '—';
    $('result').disabled = !valid;
    $('extrasInputs').querySelectorAll('input').forEach(el => { el.disabled = !incExtras; });
    document.getElementById('totalPrice').textContent = rub(total);
    const overpayPct = priceRub > 0 ? Math.round(((total - priceRub) / priceRub) * 100) : 0;
    document.getElementById('totalSub').textContent = `Таможня, перевод и пригон: +${rub(total - priceRub)} (+${overpayPct}% к инвойсу)`;

    const alertEl = document.getElementById('utilAlert');
    if (util.isCommercial) {
      const savings = util.amount - (util.prefAmount || 5200);
      alertEl.className = 'status-note warn';
      alertEl.innerHTML = `<strong>${util.reason}</strong>${state.purpose === 'personal' && totalKw > util.kwLimit ? ` Версия до ${util.kwLimit} кВт (${util.hpLimit} л.с.) сэкономит <strong>${rub(savings)}</strong>.` : ''}`;
    } else if (util.isBorderline) {
      alertEl.className = 'status-note caution';
      alertEl.innerHTML = `<strong>Пограничная мощность (${totalKw.toFixed(2)} кВт)!</strong> Формально льгота (${rub(util.amount)}) проходит до 117,68 кВт включительно, но перед покупкой проверь точные кВт в инвойсе и заводском сертификате: если там <strong>118 кВт</strong> (как у VAG 1.5 TSI — 160,44 л.с.), утильсбор вырастет до <strong>${rub(util.commercialAmount)}</strong>!`;
    } else {
      alertEl.className = 'status-note ok';
      alertEl.innerHTML = `<strong>${util.reason}.</strong> Утильсбор составит всего <strong>${rub(util.amount)}</strong>.`;
    }

    const safe = Math.max(1, total);
    document.getElementById('stackBar').innerHTML = `
      <div class="comp-seg sw-car" style="width:${(priceRub / safe * 100).toFixed(1)}%"></div>
      <div class="comp-seg sw-duty" style="width:${((duty.dutyRub + clearance) / safe * 100).toFixed(1)}%"></div>
      <div class="comp-seg sw-util" style="width:${(util.amount / safe * 100).toFixed(1)}%"></div>
      <div class="comp-seg sw-log" style="width:${(logisticsTotal / safe * 100).toFixed(1)}%"></div>
    `;

    document.getElementById('breakdown').innerHTML = `
      <div class="r-row">
        <div><span class="r-row-label">Автомобиль по инвойсу</span><span class="r-row-sub">${rawPrice.toLocaleString('ru-RU')} ${cur}</span></div>
        <span class="r-row-val">${rub(priceRub)}</span>
      </div>
      <div class="r-row">
        <div><span class="r-row-label">Таможенная пошлина</span><span class="r-row-sub">${duty.note}</span></div>
        <span class="r-row-val">${rub(duty.dutyRub)}</span>
      </div>
      <div class="r-row">
        <div><span class="r-row-label">Таможенный сбор</span></div>
        <span class="r-row-val">${rub(clearance)}</span>
      </div>
      <div class="r-row ${util.isCommercial ? 'warn' : 'ok'}">
        <div><span class="r-row-label">Утилизационный сбор</span><span class="r-row-sub">${util.isCommercial ? 'коммерческий' : 'льготный'} · ${totalKw.toFixed(2)} кВт</span></div>
        <span class="r-row-val">${rub(util.amount)}</span>
      </div>
      ${incExtras && bankFee > 0 ? `
        <div class="r-row">
          <div><span class="r-row-label">Банковский перевод и спред</span><span class="r-row-sub">${spreadPct}% от инвойса</span></div>
          <span class="r-row-val">${rub(bankFee)}</span>
        </div>
      ` : ''}
      ${incExtras ? `
        <div class="r-row">
          <div><span class="r-row-label">Доставка, СБКТС, подбор</span><span class="r-row-sub">${rub(delivery)} + ${rub(broker)} + ${rub(commission)}</span></div>
          <span class="r-row-val">${rub(delivery + broker + commission)}</span>
        </div>
      ` : ''}
    `;

    // Compare against RF market price
    const rfVal = Number(document.getElementById('rfMarketPrice').value) || 0;
    const rfOut = document.getElementById('rfCompareOut');
    if (rfVal > 100000) {
      const diff = rfVal - total;
      rfOut.classList.remove('hidden');
      if (diff >= 0) {
        rfOut.className = 'rf-compare-out win';
        rfOut.textContent = `Выгода пригона: экономия ${rub(diff)} по сравнению с РФ`;
      } else {
        rfOut.className = 'rf-compare-out loss';
        rfOut.textContent = `Пригон дороже рынка РФ на ${rub(Math.abs(diff))} — выгоднее купить в РФ`;
      }
    } else {
      rfOut.classList.add('hidden');
    }
  }

  function loadVehicleIntoCalc(v) {
    state.activePreset = v.id || null;
    setSeg('purposeSeg', 'purpose', 'personal');
    $('includeExtras').checked = true;
    $('bankSpreadPct').value = 3;
    $('advanced').open = v.fuel !== 'ice' && v.fuel !== 'ev';
    applyCountry(v.country);
    document.getElementById('carPrice').value = v.price.toLocaleString('ru-RU');
    document.getElementById('currency').value = v.cur;
    setSeg('ageSeg', 'age', v.age);
    setSeg('fuelSeg', 'fuel', v.fuel);
    document.getElementById('engineCc').value = v.cc || 1998;
    document.getElementById('powerUnit').value = v.unit || 'kw';
    document.getElementById('powerVal').value = v.power ?? v.kw;
    if (typeof v.elecKw === 'number') document.getElementById('elecKw').value = v.elecKw;
    document.getElementById('rfMarketPrice').value = v.rfPrice || v.rf || '';
    syncFuelUI();
    calculate();
  }

  function renderPresets() {
    const grid = document.getElementById('presetsGrid');
    grid.innerHTML = '';
    for (const p of CAR_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn' + (state.activePreset === p.id ? ' selected' : '');
      const pText = p.unit === 'kw' ? `${p.power} кВт` : `${p.power} л.с.`;
      btn.innerHTML = `
        <span class="preset-name">${p.name}</span>
        <span class="preset-meta">${p.cc ? (p.cc / 1000).toFixed(1) + ' л · ' : ''}${pText}</span>
        <span class="preset-status ${p.comm ? 'comm' : ''}">${p.tag}</span>
      `;
      btn.onclick = () => {
        state.activePreset = p.id;
        const i = models.findIndex(v => v.id === p.id);
        if (i !== -1) return selectSlide(i, true);
        loadVehicleIntoCalc(p);
        renderPresets();
        goToCalc();
      };
      grid.appendChild(btn);
    }
  }

  function renderCatalog() {
    const body = document.getElementById('catalogBody');
    const q = state.catQuery.trim().toLowerCase();
    const list = PASSABLE_CATALOG.filter((item) => {
      if (state.catFilter !== 'all' && item.country !== state.catFilter) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const countryNames = { cn: 'Китай', kr: 'Корея', jp: 'Япония' };
    body.innerHTML = list.length ? '' : '<tr><td colspan="6">Нет подходящих моделей. Попробуйте изменить запрос.</td></tr>';
    for (const item of list) {
      const tr = document.createElement('tr');
      const est = estimate(item).total;
      tr.innerHTML = `
        <td class="cat-model">${item.name}</td>
        <td><span class="cat-badge">${countryNames[item.country]}</span></td>
        <td>${(item.cc / 1000).toFixed(1)} л (${item.cc} см³)</td>
        <td><strong>${item.kw} кВт</strong> / ${item.hp} л.с.</td>
        <td>${item.price.toLocaleString('ru-RU')} ${item.cur}</td>
        <td class="cat-est">~${rub(est)}</td>
      `;
      tr.onclick = () => {
        state.activePreset = null;
        loadVehicleIntoCalc({ ...item, unit: 'kw', power: item.kw, elecKw: 0 });
        renderPresets();
        goToCalc();
        showToast(`Подставлено: ${item.name}`);
      };
      tr.tabIndex = 0;
      tr.onkeydown = e => { if (e.key === 'Enter') tr.click(); };
      body.appendChild(tr);
    }
  }

  function setSeg(containerId, key, val) {
    state[key] = val;
    document.querySelectorAll(`#${containerId} .seg-item`).forEach((b) => {
      b.classList.toggle('active', b.dataset[key] === val);
      b.setAttribute('aria-pressed', b.dataset[key] === val);
    });
  }

  function applyCountry(code) {
    setSeg('countrySeg', 'country', code);
    const pr = COUNTRY_PRESETS[code];
    if (!pr) return;
    document.getElementById('currency').value = pr.cur;
    document.getElementById('costDelivery').value = pr.delivery;
    document.getElementById('costBroker').value = pr.broker;
    document.getElementById('costCommission').value = pr.commission;
  }

  function syncFuelUI() {
    document.getElementById('ccWrap').classList.toggle('hidden', state.fuel === 'ev');
    document.getElementById('hybridElecWrap').classList.toggle('hidden', state.fuel !== 'parallel');
    const isEvLim = state.fuel === 'ev' || state.fuel === 'series';
    document.getElementById('powerMainLabel').textContent = state.fuel === 'parallel'
      ? 'Мощность ДВС'
      : isEvLim ? '30-мин мощность электромотора' : 'Мощность двигателя';
    $('advanced').classList.toggle('nonstandard', state.fuel !== 'ice' || state.purpose !== 'personal');
  }

  function renderHistory() {
    const wrap = document.getElementById('historyList');
    const sec = document.getElementById('historySection');
    $('empty').hidden = !!history.length;
    $('savedCount').hidden = !history.length;
    $('savedCount').textContent = history.length;
    if (!history.length) {
      sec.classList.add('hidden');
      return;
    }
    sec.classList.remove('hidden');
    wrap.innerHTML = history.map((h) => `
      <div class="comp-card">
        <div class="comp-title">${h.label}</div>
        <div class="comp-price">${rub(h.total)}</div>
        <div class="comp-meta">Авто ${rub(h.priceRub)} · Пошлина ${rub(h.dutyRub)} · Утиль ${rub(h.util)}</div>
      </div>
    `).join('');
  }

  function bindEvents() {
    document.querySelectorAll('#countrySeg .seg-item').forEach((b) => {
      b.onclick = () => { state.activePreset = null; applyCountry(b.dataset.country); renderPresets(); calculate(); };
    });
    document.querySelectorAll('#ageSeg .seg-item').forEach((b) => {
      b.onclick = () => { state.activePreset = null; setSeg('ageSeg', 'age', b.dataset.age); renderPresets(); calculate(); };
    });
    document.querySelectorAll('#fuelSeg .seg-item').forEach((b) => {
      b.onclick = () => { state.activePreset = null; setSeg('fuelSeg', 'fuel', b.dataset.fuel); syncFuelUI(); renderPresets(); calculate(); };
    });
    document.querySelectorAll('#purposeSeg .seg-item').forEach((b) => {
      b.onclick = () => { setSeg('purposeSeg', 'purpose', b.dataset.purpose); calculate(); };
    });

    document.querySelectorAll('#catFilterSeg .seg-item').forEach((b) => {
      b.onclick = () => {
        state.catFilter = b.dataset.cat;
        document.querySelectorAll('#catFilterSeg .seg-item').forEach((x) => x.classList.toggle('active', x === b));
        renderCatalog();
      };
    });
    document.getElementById('catSearch').addEventListener('input', (e) => {
      state.catQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('powerUnit').addEventListener('change', (e) => {
      const el = document.getElementById('powerVal');
      const cur = Number(el.value) || 150;
      if (e.target.value === 'kw') el.value = (cur * KW_PER_HP).toFixed(2);
      else el.value = Math.round(cur / KW_PER_HP);
      calculate();
    });

    ['carPrice', 'currency', 'engineCc', 'powerVal', 'elecKw', 'includeExtras', 'bankSpreadPct', 'costDelivery', 'costBroker', 'costCommission', 'rfMarketPrice'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => { state.activePreset = null; calculate(); });
      el.addEventListener('change', calculate);
    });

    document.getElementById('refreshRatesBtn').onclick = () => fetchCbrRates(true);

    document.getElementById('copyBtn').onclick = () => {
      if (!lastCalc) return;
      const c = lastCalc;
      const text = [
        'Расчёт растаможки и пригона авто (2026)',
        `Авто по инвойсу: ${c.rawPrice.toLocaleString('ru-RU')} ${c.cur} (${rub(c.priceRub)})`,
        `Мощность: ${c.kw.toFixed(2)} кВт (${c.hp.toFixed(1)} л.с.)${c.fuel === 'ev' ? ', Электро' : ', ' + c.cc + ' см³'}`,
        `Пошлина: ${rub(c.dutyRub)} (${c.dutyNote})`,
        `Таможенный сбор: ${rub(c.clearance)}`,
        `Утильсбор: ${rub(c.util.amount)} (${c.util.isCommercial ? 'коммерческий' : 'льготный'})`,
        c.bankFee > 0 ? `Перевод и спред (${c.spreadPct}%): ${rub(c.bankFee)}` : null,
        (c.delivery + c.broker + c.commission) > 0 ? `Доставка, СБКТС и подбор: ${rub(c.delivery + c.broker + c.commission)}` : null,
        `Итого под ключ: ${rub(c.total)}`
      ].filter(Boolean).join('\n');

      const labelEl = document.getElementById('copyBtnText');
      if (!navigator.clipboard) return showToast('Копирование недоступно в этом браузере');
      navigator.clipboard.writeText(text).then(() => {
        labelEl.textContent = 'Скопировано';
        showToast('Смета скопирована в буфер обмена');
        setTimeout(() => { labelEl.textContent = 'Скопировать смету'; }, 1800);
      }).catch(() => showToast('Не удалось скопировать'));
    };

    document.getElementById('saveHistoryBtn').onclick = () => {
      if (!lastCalc) return;
      const c = lastCalc;
      const label = `${c.fuel === 'ev' ? 'Электро' : (c.cc / 1000).toFixed(1) + ' л'} · ${c.kw.toFixed(1)} кВт · ${c.rawPrice.toLocaleString('ru-RU')} ${c.cur}`;
      history.unshift({ label, total: c.total, priceRub: c.priceRub, dutyRub: c.dutyRub, util: c.util.amount });
      history = history.slice(0, 6);
      try { localStorage.setItem('customs2026_hist', JSON.stringify(history)); } catch (e) {}
      renderHistory();
      showToast('Расчёт сохранён');
    };

    document.getElementById('clearHistoryBtn').onclick = () => {
      history = [];
      try { localStorage.removeItem('customs2026_hist'); } catch (e) {}
      renderHistory();
    };
  }

  renderShowcase();
  bindShowcase();
  renderPresets();
  renderRates();
  bindEvents();
  loadVehicleIntoCalc(CAR_PRESETS[1]); // Default to Mazda CX-5 2.0 (clean real example with RF compare)
  renderCatalog();
  renderHistory();
  fetchCbrRates(false);
})();
