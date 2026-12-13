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
    t.classList.add('visible');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('visible'), 2200);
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
      if (notify) showToast('Курсы ЦБ РФ обновлены');
    } catch (e) {
      renderRates();
      if (notify) showToast('Используются сохранённые курсы');
    }
  }

  function renderRates() {
    document.getElementById('ratesStrip').innerHTML = `
      <span>EUR <strong>${rates.EUR.toFixed(1)}</strong></span>
      <span>USD <strong>${rates.USD.toFixed(1)}</strong></span>
      <span>CNY <strong>${rates.CNY.toFixed(2)}</strong></span>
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

  function estimateRowTotal(item) {
    const pr = COUNTRY_PRESETS[item.country];
    const priceRub = item.price * (rates[item.cur] || 1);
    const bankFee = priceRub * 0.03;
    const duty = calcDuty(priceRub / rates.EUR, item.age, item.fuel, item.cc, item.hp);
    const clearance = calcClearanceFee(priceRub);
    const util = item.age === 'new' ? 3400 : 5200;
    return priceRub + bankFee + duty.dutyRub + clearance + util + pr.delivery + pr.broker + pr.commission;
  }

  function calculate() {
    const rawPrice = Math.max(0, Number(document.getElementById('carPrice').value) || 0);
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
    applyCountry(v.country);
    document.getElementById('carPrice').value = v.price;
    document.getElementById('currency').value = v.cur;
    setSeg('ageSeg', 'age', v.age);
    setSeg('fuelSeg', 'fuel', v.fuel);
    if (v.cc) document.getElementById('engineCc').value = v.cc;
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
        loadVehicleIntoCalc(p);
        renderPresets();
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

    const countryNames = { cn: 'CN Китай', kr: 'KR Корея', jp: 'JP Япония' };
    body.innerHTML = '';
    for (const item of list) {
      const tr = document.createElement('tr');
      const est = estimateRowTotal(item);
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
        document.getElementById('calcTop').scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`Подставлено: ${item.name}`);
      };
      body.appendChild(tr);
    }
  }

  function setSeg(containerId, key, val) {
    state[key] = val;
    document.querySelectorAll(`#${containerId} .seg-item`).forEach((b) => {
      b.classList.toggle('active', b.dataset[key] === val);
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
    document.getElementById('hpLimitHint').textContent = isEvLim ? 'лимит 58,84 кВт (80 л.с.)' : 'лимит 117,68 кВт (160 л.с.)';
  }

  function renderHistory() {
    const wrap = document.getElementById('historyList');
    const sec = document.getElementById('historySection');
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
      navigator.clipboard?.writeText(text).then(() => {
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
      showToast('Добавлено в сравнение');
    };

    document.getElementById('clearHistoryBtn').onclick = () => {
      history = [];
      try { localStorage.removeItem('customs2026_hist'); } catch (e) {}
      renderHistory();
    };
  }

  renderPresets();
  renderRates();
  bindEvents();
  loadVehicleIntoCalc(CAR_PRESETS[1]); // Default to Mazda CX-5 2.0 (clean real example with RF compare)
  renderCatalog();
  renderHistory();
  fetchCbrRates(false);
})();
