// Таможня.Расчёт 2026 — Modular Pro Features
// 1. Reverse Budget Calculator (RUB -> Max Foreign Invoice)
// 2. Passable Date (3–5 yr Delivery Window), Japan Sanctions & VIN Decoder Auditor
// 3. Annual RF Transport Tax by Region
// 4. Catalog Lot Detail Modal + Sticky Compare Dock + Side-by-Side Compare Table
// 5. Offline PWA Service Worker Registration

(() => {
  const app = window.TAMOZHNYA_APP;
  if (!app) return;

  /* ==========================================================================
     1. REVERSE BUDGET CALCULATOR (FROM RUB TARGET TO MAX FOREIGN INVOICE)
     ========================================================================== */
  let calcMode = 'forward';

  function solveReverseBudget() {
    if (calcMode !== 'reverse') return;
    const budget = Math.max(0, Number(document.getElementById('targetBudgetRub')?.value) || 0);
    const cur = document.getElementById('currency')?.value || 'CNY';
    const rate = app.rates[cur] || 13.45;
    const cc = Number(document.getElementById('engineCc')?.value) || 1998;
    const power = Number(document.getElementById('powerVal')?.value) || 150;
    const unit = document.getElementById('powerUnit')?.value || 'hp';
    const elecKw = Number(document.getElementById('elecKw')?.value) || 0;
    const purpose = app.state.purpose;
    const country = app.state.country;
    const age = app.state.age;
    const fuel = app.state.fuel;

    // Binary search max invoice price in foreign currency such that total <= budget
    const evalPrice = (foreignPrice) => {
      const incExtras = document.getElementById('includeExtras')?.checked;
      const spreadPct = incExtras ? Math.max(0, Number(document.getElementById('bankSpreadPct')?.value) || 0) : 0;
      const delivery = incExtras ? Math.max(0, Number(document.getElementById('costDelivery')?.value) || 0) : 0;
      const broker = incExtras ? Math.max(0, Number(document.getElementById('costBroker')?.value) || 0) : 0;
      const commission = incExtras ? Math.max(0, Number(document.getElementById('costCommission')?.value) || 0) : 0;
      const est = app.computeVehicleEstimate({
        country, price: foreignPrice, cur, age, fuel, cc, power, unit, elecKw, purpose
      });
      // Adjust logistics/spread to exact user inputs
      const priceRub = foreignPrice * rate;
      const baseLog = est.delivery + est.broker + est.commission + est.bankFee;
      const userLog = delivery + broker + commission + Math.round(priceRub * (spreadPct / 100));
      return est.total - baseLog + userLog;
    };

    const minTotal = evalPrice(100);
    const outBox = document.getElementById('reverseResultBox');
    const hintEl = document.getElementById('reverseCeilingHint');

    if (budget <= minTotal) {
      if (outBox) {
        outBox.innerHTML = `<span class="rev-warn">Бюджета ${app.rub(budget)} недостаточно даже для таможни и доставки (мин. ~${app.rub(minTotal)}).</span>`;
      }
      if (hintEl) hintEl.textContent = 'Нужен выше бюджет';
      return;
    }

    let lo = 100;
    let hi = Math.max(5000, Math.round((budget / rate) * 1.2));
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (evalPrice(mid) <= budget) lo = mid;
      else hi = mid;
    }

    const roundStep = cur === 'KRW' ? 100000 : cur === 'JPY' ? 10000 : cur === 'CNY' ? 500 : 100;
    const maxForeign = Math.max(roundStep, Math.floor(lo / roundStep) * roundStep);
    const maxRub = Math.round(maxForeign * rate);

    const priceInput = document.getElementById('carPrice');
    if (priceInput && Number(priceInput.value) !== maxForeign) {
      priceInput.value = String(maxForeign);
      app.calculate();
    }

    if (hintEl) hintEl.textContent = `до ${maxForeign.toLocaleString('ru-RU')} ${cur}`;
    if (outBox) {
      outBox.innerHTML = `
        <div class="rev-main">
          Потолок на площадке: <strong>до ${maxForeign.toLocaleString('ru-RU')} ${cur}</strong> (≈ ${app.rub(maxRub)})
        </div>
        <button type="button" class="rev-cat-btn" id="revShowInCatalogBtn">
          Показать авто в каталоге до ${app.rubCompact(budget)} →
        </button>
      `;
      document.getElementById('revShowInCatalogBtn')?.addEventListener('click', () => {
        app.state.catMaxBudget = budget;
        const sel = document.getElementById('catMaxBudget');
        if (sel) {
          // pick nearest or keep custom in state
          sel.value = '0';
        }
        app.switchView('catalog');
        app.renderCatalog(true);
        app.showToast(`Каталог отфильтрован до ${app.rub(budget)}`);
      });
    }
  }

  const modeSeg = document.getElementById('calcModeSeg');
  if (modeSeg) {
    modeSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      calcMode = btn.dataset.mode;
      modeSeg.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      const thumb = modeSeg.querySelector('.seg-thumb');
      if (thumb) thumb.style.transform = calcMode === 'reverse' ? 'translateX(100%)' : 'translateX(0)';
      document.getElementById('reverseBudgetGroup')?.classList.toggle('is-hidden', calcMode !== 'reverse');
      document.getElementById('invoicePriceGroup')?.classList.toggle('is-hidden', calcMode === 'reverse');
      if (calcMode === 'reverse') solveReverseBudget();
    });
  }

  document.getElementById('targetBudgetRub')?.addEventListener('input', solveReverseBudget);
  ['countrySeg', 'ageSeg', 'fuelSeg', 'purposeSeg'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      if (calcMode === 'reverse') setTimeout(solveReverseBudget, 20);
    });
  });
  ['engineCc', 'powerVal', 'powerUnit', 'elecKw', 'currency', 'includeExtras', 'bankSpreadPct', 'costDelivery', 'costBroker', 'costCommission'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => {
      if (calcMode === 'reverse') solveReverseBudget();
    });
    document.getElementById(id)?.addEventListener('change', () => {
      if (calcMode === 'reverse') solveReverseBudget();
    });
  });

  /* ==========================================================================
     2. ANNUAL TRANSPORT TAX BY RF REGION (INSIDE DRAWER)
     ========================================================================== */
  const TAX_TABLES = {
    msk: { name: 'Москва', brackets: [[100, 12], [125, 25], [150, 35], [175, 45], [200, 50], [225, 65], [250, 75], [9999, 150]] },
    mo:  { name: 'Московская обл.', brackets: [[100, 10], [150, 34], [200, 49], [250, 75], [9999, 150]] },
    spb: { name: 'Санкт-Петербург', brackets: [[100, 24], [150, 35], [200, 50], [250, 75], [9999, 150]] },
    vl:  { name: 'Приморье', brackets: [[100, 15], [150, 25], [200, 45], [250, 75], [9999, 150]] },
    reg: { name: 'Регионы РФ', brackets: [[100, 12], [150, 28], [200, 45], [250, 72], [9999, 145]] }
  };

  function updateTransportTax(calcData) {
    const out = document.getElementById('taxOutLine');
    const regEl = document.getElementById('taxRegionSelect');
    if (!out || !regEl) return;
    const c = calcData || app.getLastCalc();
    if (!c) return;
    const reg = TAX_TABLES[regEl.value] || TAX_TABLES.msk;
    const hp = Math.round(c.hp || 0);
    if (c.fuel === 'ev' && (regEl.value === 'msk' || regEl.value === 'mo' || regEl.value === 'spb')) {
      out.innerHTML = `<strong>0 ₽ / год</strong> · В регионе «${reg.name}» действует льгота на электромобили (проверяйте лимит на дату регистрации).`;
      return;
    }
    const rate = (reg.brackets.find(([maxHp]) => hp <= maxHp) || [9999, 150])[1];
    const annual = Math.round(hp * rate);
    out.innerHTML = `<strong>${app.rub(annual)} / год</strong> · ставка ${rate} ₽/л.с. × ${hp} л.с. (${reg.name})`;
  }

  document.getElementById('taxRegionSelect')?.addEventListener('change', () => updateTransportTax());
  window.addEventListener('tamozhnya:calc', (e) => updateTransportTax(e.detail));
  updateTransportTax();

  /* ==========================================================================
     3. PASSABLE DATE (3–5 YR WINDOW), JAPAN SANCTIONS & VIN DECODER AUDITOR
     ========================================================================== */
  const DELIVERY_DAYS = { kr: 30, cn: 38, jp: 42, eu: 55 };

  const WMI_MAP = {
    J: 'Япония', K: 'Южная Корея', L: 'Китай', W: 'Германия',
    S: 'Великобритания', V: 'Франция / Испания', T: 'Чехия (Skoda)', Y: 'Швеция / Бельгия',
    Z: 'Италия', '1': 'США', '2': 'Канада', '3': 'Мексика', '5': 'США', U: 'Словакия / Польша', X: 'РФ / СНГ'
  };

  const VIN_YEAR_MAP = {
    J: 2018, K: 2019, L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025, T: 2026, V: 2027
  };

  function runAuditor() {
    const out = document.getElementById('auditorResults');
    if (!out) return;

    const m = Number(document.getElementById('audMonth')?.value) || 3;
    const y = Number(document.getElementById('audYear')?.value) || 2022;
    const country = document.getElementById('audCountry')?.value || 'cn';
    const cc = Number(document.getElementById('audCc')?.value) || 1998;
    const kw = Number(document.getElementById('audKw')?.value) || 114;
    const vin = (document.getElementById('audVin')?.value || '').trim().toUpperCase();

    const deliveryDays = DELIVERY_DAYS[country] || 38;
    const now = new Date();
    const arrivalDate = new Date(now.getTime() + deliveryDays * 86400000);
    const prodDate = new Date(y, m - 1, 15);
    const ageDaysAtArrival = Math.floor((arrivalDate.getTime() - prodDate.getTime()) / 86400000);
    const min3yr = 3 * 365.25;
    const max5yr = 5 * 365.25;

    let ageBadge = 'is-ok';
    let ageTitle = '';
    let ageDesc = '';
    let barPct = 50;

    if (ageDaysAtArrival < min3yr) {
      const waitDays = Math.ceil(min3yr - ageDaysAtArrival);
      ageBadge = 'is-caution';
      ageTitle = `Ещё НЕ проходная (< 3 лет на дату ПТД)`;
      ageDesc = `С учётом доставки ${deliveryDays} дн. авто приедет моложе 3 лет (пошлина 48% от стоимости). Станет проходным через ~${waitDays} дн. (${Math.ceil(waitDays / 30)} мес.).`;
      barPct = Math.max(8, Math.round((ageDaysAtArrival / min3yr) * 30));
    } else if (ageDaysAtArrival <= max5yr) {
      const leftDays = Math.floor(max5yr - ageDaysAtArrival);
      barPct = Math.min(92, 30 + Math.round(((ageDaysAtArrival - min3yr) / (max5yr - min3yr)) * 62));
      if (leftDays < 60) {
        ageBadge = 'is-caution';
        ageTitle = `ОПАСНАЯ ГРАНИЦА: осталось всего ${leftDays} дн. до 5 лет!`;
        ageDesc = `На дату прихода на таможню (+${deliveryDays} дн.) запас минимальный. Любая задержка на границе переведёт авто в категорию 5+ лет (+350–650 тыс. ₽ к пошлине!).`;
      } else {
        ageBadge = 'is-ok';
        ageTitle = `Идеально проходит в окно 3–5 лет (запас ~${leftDays} дн.)`;
        ageDesc = `На дату подачи ПТД (+${deliveryDays} дн. доставки) действует минимальная фиксированная пошлина по объёму двигателя ЕТС 3–5 лет.`;
      }
    } else {
      const overDays = Math.floor(ageDaysAtArrival - max5yr);
      ageBadge = 'is-warn';
      ageTitle = `Выпадает из проходных (> 5 лет на дату ПТД)`;
      ageDesc = `С учётом доставки ${deliveryDays} дн. авто будет старше 5 лет на ${overDays} дн. — ставка пошлины почти вдвое выше (3,0–5,7 €/см³).`;
      barPct = 100;
    }

    // kW Check
    const isEv = cc === 0;
    const limit = isEv ? 58.84 : 117.68;
    const kwStatus = kw > limit ? 'is-warn' : kw >= (isEv ? 57 : 116) ? 'is-caution' : 'is-ok';
    const kwText = kw > limit
      ? `Коммерческий утильсбор: ${kw} кВт > ${limit} кВт (+${(kw - limit).toFixed(2)} кВт перебора).`
      : kw >= (isEv ? 57 : 116)
      ? `Погранично (${kw} кВт при лимите ${limit} кВт) — обязательно сверьте кВт в инвойсе до оплаты!`
      : `Льготный утильсбор 3 400 / 5 200 ₽: ${kw} кВт ≤ ${limit} кВт (запас ${(limit - kw).toFixed(2)} кВт).`;

    // Japan sanctions check
    let jpHtml = '';
    if (country === 'jp') {
      const sanctioned = cc > 1900 || isEv;
      jpHtml = `
        <div class="aud-card ${sanctioned ? 'is-caution' : 'is-ok'}">
          <div class="aud-card-kicker">ЭКСПОРТНЫЕ ОГРАНИЧЕНИЯ ЯПОНИИ</div>
          <div class="aud-card-val">${sanctioned ? 'Санкционный транзит (>1,9 л / EV)' : 'Прямой вывоз из Японии без санкций'}</div>
          <p>${sanctioned ? 'Двигатели свыше 1 900 см³, гибриды и электромобили везутся транзитным маршрутом (+60–110 тыс. ₽ к базовой логистике).' : 'Чистый бензин до 1 900 см³ — стандартная прямая отправка во Владивосток.'}</p>
        </div>
      `;
    }

    // VIN decode
    let vinHtml = '';
    if (vin.length > 0) {
      const badChars = /[IOQ]/.test(vin);
      const validLen = vin.length === 17;
      const countryOrigin = WMI_MAP[vin[0]] || 'Не определена (возможно японский фрейм)';
      const modelYear = validLen ? (VIN_YEAR_MAP[vin[9]] || 'не распознан') : '—';
      vinHtml = `
        <div class="aud-card ${badChars ? 'is-warn' : validLen ? 'is-ok' : 'is-caution'}">
          <div class="aud-card-kicker">РАСШИФРОВКА VIN (${vin.length} симв.)</div>
          <div class="aud-card-val">${badChars ? 'Ошибка: недопустимые символы I/O/Q' : `Страна сборки: ${countryOrigin} · Модельный год: ${modelYear}`}</div>
          <p>${validLen ? 'Формат 17-значного VIN корректен. Помните: ФТС определяет возраст по дате производства (месяц/год), а не по модельному году из VIN!' : 'Для стандартного VIN требуется 17 символов (для праворульных авто из Японии используется фрейм 9–14 символов).'}</p>
        </div>
      `;
    }

    out.innerHTML = `
      <div class="aud-card ${ageBadge}">
        <div class="aud-card-kicker">ПРОХОДНОЕ ОКНО 3–5 ЛЕТ (ДОСТАВКА ~${deliveryDays} ДН.)</div>
        <div class="aud-card-val">${ageTitle}</div>
        <div class="aud-timeline" aria-hidden="true">
          <span class="aud-zone-new">До 3 лет</span>
          <span class="aud-zone-mid">3–5 лет (льготная пошлина)</span>
          <span class="aud-zone-old">5+</span>
          <i class="aud-marker" style="left:${barPct}%"></i>
        </div>
        <p>${ageDesc}</p>
      </div>
      <div class="aud-card ${kwStatus}">
        <div class="aud-card-kicker">ПРОВЕРКА ПОРОГА УТИЛЬСБОРА 2026</div>
        <div class="aud-card-val">${kw} кВт / лимит ${limit} кВт</div>
        <p>${kwText}</p>
      </div>
      ${jpHtml}
      ${vinHtml}
    `;
  }

  ['audMonth', 'audYear', 'audCountry', 'audCc', 'audKw', 'audVin'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', runAuditor);
      el.addEventListener('change', runAuditor);
    }
  });
  runAuditor();

  /* ==========================================================================
     4. LOT DETAIL MODAL + STICKY COMPARE DOCK + SIDE-BY-SIDE COMPARE TABLE
     ========================================================================== */
  function openModal(id) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => closeModal(el.dataset.closeModal));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('lotModal');
      closeModal('compareModal');
    }
  });

  function openLotModal(entry, imgSrc, fallbackImg) {
    const { item, spec, est, effectiveTotal, savings, isComm } = entry;
    const body = document.getElementById('lotModalBody');
    if (!body) return;

    const isFav = app.isFav(item.slug);
    const isCmp = app.getCompareSlugs().includes(item.slug);
    const optsHtml = spec.opts.length
      ? spec.opts.map((o) => `<span class="lot-opt-pill">${app.OPTION_LABELS[o] || o}</span>`).join('')
      : '<span class="lot-opt-pill">Базовые опции (уточняйте по комплектации)</span>';

    const dkpParams = new URLSearchParams({
      car: item.name.replace(/\s*\(\d{4}\)$/, ''),
      price: String(Math.round(effectiveTotal)),
      year: (item.name.match(/\b(20\d\d)\b/) || [, '2022'])[1]
    });

    body.innerHTML = `
      <div class="lot-modal-grid">
        <div class="lot-modal-media">
          <img src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackImg}'" alt="${item.name}" />
          <div class="lot-modal-badges">
            <span class="v-card-iso">${item.country.toUpperCase()} · ${item.isLive ? (item.sourceLabel || 'LIVE') : (app.BODY_LABELS[item.body] || '')}</span>
            <span class="v-card-util ${isComm ? 'is-comm' : est.util.isBorderline ? 'is-caution' : ''}">
              ${isComm ? 'Ком. утиль ' + app.rubCompact(est.util.amount) : 'Льгота ' + app.rub(est.util.amount)}
            </span>
          </div>
        </div>

        <div class="lot-modal-info">
          <h2 id="lotModalTitle" class="lot-modal-title">${item.name}</h2>
          <p class="lot-modal-note">${item.note}</p>

          <div class="lot-modal-price-box">
            <div>
              <span class="lot-modal-kicker">${item.turnkeyRub ? 'Цена под ключ (по данным лота)' : 'Оценка под ключ в РФ'}</span>
              <div class="lot-modal-total">~${app.rub(effectiveTotal)}</div>
            </div>
            ${item.rf ? `<div class="lot-modal-sav ${savings < 0 ? 'is-loss' : ''}">${savings >= 0 ? 'Выгода ~' + app.rubCompact(savings) + ' vs РФ' : 'Выше РФ на ~' + app.rubCompact(Math.abs(savings))}</div>` : ''}
          </div>

          <div class="lot-specs-mini">
            <div><span>Двигатель</span><strong>${item.cc ? (item.cc / 1000).toFixed(1) + ' л (' + item.cc + ' см³)' : 'Электро'}</strong></div>
            <div><span>Мощность ФТС</span><strong>${item.kw} кВт (${Math.round(item.hp)} л.с.)</strong></div>
            <div><span>Привод / КПП</span><strong>${spec.drive} · ${spec.trans}</strong></div>
            <div><span>${item.mileageKm ? 'Пробег' : 'Возраст'}</span><strong>${item.mileageKm ? item.mileageKm.toLocaleString('ru-RU') + ' км' : app.AGE_LABELS[item.age]}</strong></div>
          </div>

          <div class="lot-opts-section">
            <span class="lot-modal-kicker">Опции комплектации</span>
            <div class="lot-opts-wrap">${optsHtml}</div>
          </div>

          <div class="lot-modal-actions">
            <button type="button" class="btn-solid-light" id="lotToCalcBtn">Открыть полную смету в калькуляторе</button>
            <div class="lot-modal-subactions">
              <button type="button" class="btn-outline-dark" id="lotFavBtn">${isFav ? '♥ В избранном' : '♡ В избранное'}</button>
              <button type="button" class="btn-outline-dark" id="lotCmpBtn">${isCmp ? '✓ В сравнении' : '⇄ Сравнить'}</button>
              <a href="dkp.html?${dkpParams.toString()}" class="btn-outline-dark">Оформить ДКП →</a>
              ${item.sourceUrl ? `<a href="${item.sourceUrl}" target="_blank" rel="noopener noreferrer" class="btn-outline-dark">Оригинал поста ↗</a>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('lotToCalcBtn')?.addEventListener('click', () => {
      const presetMatch = app.CAR_PRESETS.find((p) => item.name.toLowerCase().includes(p.shortName.toLowerCase().split(' ')[0]) && p.country === item.country);
      app.loadVehicleIntoCalc(
        {
          ...item,
          id: presetMatch ? presetMatch.id : null,
          img1600: presetMatch ? presetMatch.img1600 : undefined,
          img900: presetMatch ? presetMatch.img900 : undefined,
          shortName: presetMatch ? presetMatch.shortName : item.name.toUpperCase().slice(0, 14),
          accent: presetMatch ? presetMatch.accent : undefined,
          unit: 'kw',
          power: item.kw,
          elecKw: item.elecKw || 0
        },
        { fallbackVisualCountry: item.country }
      );
      closeModal('lotModal');
      app.switchView('main');
      app.showToast(`Подставлено в калькулятор: ${item.name}`);
    });

    document.getElementById('lotFavBtn')?.addEventListener('click', (e) => {
      app.toggleFav(item.slug);
      e.currentTarget.textContent = app.isFav(item.slug) ? '♥ В избранном' : '♡ В избранное';
    });

    document.getElementById('lotCmpBtn')?.addEventListener('click', (e) => {
      app.toggleCompare(item.slug);
      e.currentTarget.textContent = app.getCompareSlugs().includes(item.slug) ? '✓ В сравнении' : '⇄ Сравнить';
    });

    openModal('lotModal');
  }

  function renderCompareDock() {
    const dock = document.getElementById('compareDock');
    const itemsEl = document.getElementById('compareDockItems');
    const cntEl = document.getElementById('compareDockCount');
    if (!dock || !itemsEl) return;

    const entries = app.getCompareEntries();
    dock.classList.toggle('is-hidden', entries.length === 0);
    if (cntEl) cntEl.textContent = String(entries.length);

    itemsEl.innerHTML = entries
      .map(
        ({ item }) => `
        <span class="compare-chip">
          <span>${item.name.slice(0, 22)}</span>
          <button type="button" data-rm-cmp="${item.slug}" aria-label="Убрать">×</button>
        </span>
      `
      )
      .join('');

    itemsEl.querySelectorAll('[data-rm-cmp]').forEach((b) => {
      b.addEventListener('click', () => app.toggleCompare(b.dataset.rmCmp));
    });
  }

  function openCompareTableModal() {
    const entries = app.getCompareEntries();
    if (entries.length < 2) {
      app.showToast('Выберите минимум 2 автомобиля кнопкой ⇄ для сравнения');
      return;
    }
    const wrap = document.getElementById('compareTableWrap');
    if (!wrap) return;

    const minPrice = Math.min(...entries.map((e) => e.effectiveTotal));
    const allOptKeys = Object.keys(app.OPTION_LABELS);

    const rows = [
      ['Страна', ...entries.map((e) => `${e.item.country.toUpperCase()} · ${app.COUNTRY_PRESETS[e.item.country]?.name || ''}`)],
      ['Итого под ключ', ...entries.map((e) => `<strong class="${e.effectiveTotal === minPrice ? 'cmp-best' : ''}">~${app.rub(e.effectiveTotal)}</strong>`)],
      ['Утильсбор 2026', ...entries.map((e) => `<span class="${e.isComm ? 'cmp-warn' : 'cmp-best'}">${e.isComm ? 'Ком. ' + app.rubCompact(e.est.util.amount) : 'Льгота ' + app.rub(e.est.util.amount)}</span>`)],
      ['Мощность ФТС', ...entries.map((e) => `${e.item.kw} кВт (${Math.round(e.item.hp)} л.с.)`)],
      ['Объём', ...entries.map((e) => (e.item.cc ? `${e.item.cc} см³` : 'Электро'))],
      ['Привод / КПП', ...entries.map((e) => `${e.spec.drive} · ${e.spec.trans}`)],
      ['Выгода vs РФ', ...entries.map((e) => (e.item.rf ? (e.savings >= 0 ? `<span class="cmp-best">−${app.rubCompact(e.savings)}</span>` : `+${app.rubCompact(Math.abs(e.savings))}`) : '—'))],
      ...allOptKeys.map((k) => [
        app.OPTION_LABELS[k],
        ...entries.map((e) => (e.spec.opts.includes(k) ? '<span class="cmp-best">✓ Есть</span>' : '<span class="cmp-no">—</span>'))
      ])
    ];

    wrap.innerHTML = `
      <table class="cmp-table">
        <thead>
          <tr>
            <th>Параметр</th>
            ${entries.map((e) => `<th>${e.item.name}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `<tr><td>${r[0]}</td>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    `;
    openModal('compareModal');
  }

  document.getElementById('openCompareModalBtn')?.addEventListener('click', openCompareTableModal);
  document.getElementById('clearCompareDockBtn')?.addEventListener('click', () => app.clearCompare());
  window.addEventListener('tamozhnya:compare', renderCompareDock);
  renderCompareDock();

  window.TAMOZHNYA_FEATURES = { openLotModal, openCompareTableModal, runAuditor, solveReverseBudget };

  /* ==========================================================================
     5. REGISTER OFFLINE PWA SERVICE WORKER
     ========================================================================== */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
