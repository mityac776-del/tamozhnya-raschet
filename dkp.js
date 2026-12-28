(() => {
  const STORAGE_KEY = 'tamozhnya_dkp_draft_v1';

  const FIELD_IDS = [
    'dealCity', 'dealDate', 'dealPrice', 'depositAmount', 'depositDeadline',
    'sellerName', 'sellerDob', 'sellerPassNum', 'sellerPassDate', 'sellerPhone', 'sellerPassBy', 'sellerAddr',
    'buyerName', 'buyerDob', 'buyerPassNum', 'buyerPassDate', 'buyerPhone', 'buyerPassBy', 'buyerAddr',
    'carMakeModel', 'carVin', 'carYear', 'carColor', 'carPlate', 'carEngine', 'carBodyType',
    'ptsType', 'carPtsNum', 'carPtsDate', 'carPtsBy', 'carSts', 'carMileage', 'carKeys'
  ];

  let activeDocMode = 'dkp'; // 'dkp' | 'deposit' | 'receipt'

  // Russian integer-to-words converter for rubles (0 .. 999 999 999)
  function rubToWords(num) {
    const n = Math.floor(Math.max(0, Number(num) || 0));
    if (n === 0) return 'Ноль рублей 00 копеек';

    const onesM = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
    const onesF = ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
    const teens = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
    const tens = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
    const hundreds = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];

    function morph(v, f1, f2, f5) {
      const m100 = v % 100;
      const m10 = v % 10;
      if (m100 >= 11 && m100 <= 19) return f5;
      if (m10 === 1) return f1;
      if (m10 >= 2 && m10 <= 4) return f2;
      return f5;
    }

    function triad(v, feminine) {
      const res = [];
      const h = Math.floor(v / 100);
      const t = Math.floor((v % 100) / 10);
      const o = v % 10;
      if (h) res.push(hundreds[h]);
      if (t === 1) {
        res.push(teens[o]);
      } else {
        if (t > 1) res.push(tens[t]);
        if (o) res.push((feminine ? onesF : onesM)[o]);
      }
      return res.join(' ');
    }

    const parts = [];
    const millions = Math.floor(n / 1000000);
    const thousands = Math.floor((n % 1000000) / 1000);
    const rest = n % 1000;

    if (millions) parts.push(`${triad(millions, false)} ${morph(millions, 'миллион', 'миллиона', 'миллионов')}`);
    if (thousands) parts.push(`${triad(thousands, true)} ${morph(thousands, 'тысяча', 'тысячи', 'тысяч')}`);
    if (rest) parts.push(triad(rest, false));

    const text = parts.join(' ').trim();
    const capitalized = text.charAt(0).toUpperCase() + text.slice(1);
    return `${capitalized} ${morph(n, 'рубль', 'рубля', 'рублей')} 00 копеек`;
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function valOrBlank(val, placeholder = '______________________') {
    const t = String(val || '').trim();
    return t ? `<strong>${esc(t)}</strong>` : `<span class="blank-line">${placeholder}</span>`;
  }

  function formatRuDate(iso) {
    if (!iso || !iso.includes('-')) return '«___» ____________ 2026 г.';
    const [y, m, d] = iso.split('-');
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const mName = months[Math.max(0, Math.min(11, Number(m) - 1))];
    return `«${d}» ${mName} ${y} г.`;
  }

  function readState() {
    const s = {};
    for (const id of FIELD_IDS) {
      const el = document.getElementById(id);
      s[id] = el ? el.value : '';
    }
    s.optThreeCopies = document.getElementById('optThreeCopies').checked;
    s.optIncludeAct = document.getElementById('optIncludeAct').checked;
    return s;
  }

  function writeState(s) {
    for (const id of FIELD_IDS) {
      const el = document.getElementById(id);
      if (el && s[id] !== undefined) el.value = s[id];
    }
    if (typeof s.optThreeCopies === 'boolean') document.getElementById('optThreeCopies').checked = s.optThreeCopies;
    if (typeof s.optIncludeAct === 'boolean') document.getElementById('optIncludeAct').checked = s.optIncludeAct;
  }

  function buildContractHtml(s, copyLabel) {
    const priceNum = Number(s.dealPrice) || 0;
    const priceFormatted = priceNum > 0
      ? `<strong>${priceNum.toLocaleString('ru-RU')} руб. 00 коп.</strong> (${esc(rubToWords(priceNum))})`
      : '<span class="blank-line">________________ руб. 00 коп. (________________________)</span>';

    const ptsLabel = s.ptsType === 'epts' ? 'ЭПТС (электронный)' : 'ПТС (бумажный)';
    const ptsFull = s.carPtsNum
      ? `${ptsLabel} № <strong>${esc(s.carPtsNum)}</strong>${s.carPtsDate ? ' от ' + esc(s.carPtsDate) : ''}${s.carPtsBy ? ', выдан: ' + esc(s.carPtsBy) : ''}`
      : '<span class="blank-line">__________________________________</span>';

    return `
      <h2>Договор купли-продажи транспортного средства</h2>
      <div class="doc-sub">${copyLabel ? esc(copyLabel) : 'Типовая форма для регистрации в ГИБДД РФ (2026)'}</div>
      <div class="doc-meta">
        <span>${valOrBlank(s.dealCity, 'г. _______________')}</span>
        <span>${formatRuDate(s.dealDate)}</span>
      </div>

      <p>
        Гражданин(ка) ${valOrBlank(s.sellerName, 'ФИО Продавца')}, дата рождения ${valOrBlank(s.sellerDob, '__.__.____')},
        паспорт ${valOrBlank(s.sellerPassNum, '____ ______')}, выдан ${valOrBlank(s.sellerPassBy, 'кем выдан')}
        ${s.sellerPassDate ? 'от <strong>' + esc(s.sellerPassDate) + '</strong>' : ''},
        зарегистрированный(ая) по адресу: ${valOrBlank(s.sellerAddr, 'адрес регистрации')}${s.sellerPhone ? ', тел.: ' + esc(s.sellerPhone) : ''},
        именуемый(ая) в дальнейшем <strong>«Продавец»</strong>, с одной стороны, и
      </p>

      <p>
        гражданин(ка) ${valOrBlank(s.buyerName, 'ФИО Покупателя')}, дата рождения ${valOrBlank(s.buyerDob, '__.__.____')},
        паспорт ${valOrBlank(s.buyerPassNum, '____ ______')}, выдан ${valOrBlank(s.buyerPassBy, 'кем выдан')}
        ${s.buyerPassDate ? 'от <strong>' + esc(s.buyerPassDate) + '</strong>' : ''},
        зарегистрированный(ая) по адресу: ${valOrBlank(s.buyerAddr, 'адрес регистрации')}${s.buyerPhone ? ', тел.: ' + esc(s.buyerPhone) : ''},
        именуемый(ая) в дальнейшем <strong>«Покупатель»</strong>, с другой стороны, заключили настоящий Договор о нижеследующем:
      </p>

      <p><strong>1. Предмет договора.</strong> Продавец обязуется передать в собственность Покупателя, а Покупатель обязуется принять и оплатить следующее транспортное средство (далее — ТС):</p>

      <table class="doc-table">
        <tr><td>Марка, модель ТС</td><td>${valOrBlank(s.carMakeModel)}</td></tr>
        <tr><td>Идентификационный номер (VIN / кузов)</td><td>${valOrBlank((s.carVin || '').toUpperCase())}</td></tr>
        <tr><td>Тип, категория / Год выпуска / Цвет</td><td>${valOrBlank(s.carBodyType)} · ${valOrBlank(s.carYear, '____')} г. · ${valOrBlank(s.carColor, '______')}</td></tr>
        <tr><td>Модель и № двигателя</td><td>${valOrBlank(s.carEngine, '________________')}</td></tr>
        <tr><td>Паспорт ТС (${ptsLabel})</td><td>${ptsFull}</td></tr>
        <tr><td>Свидетельство о регистрации (СТС)</td><td>${valOrBlank(s.carSts, 'отсутствует / не выдавалось')}</td></tr>
        <tr><td>Государственный рег. знак</td><td>${valOrBlank((s.carPlate || '').toUpperCase(), 'отсутствует')}</td></tr>
      </table>

      <p><strong>2. Стоимость и расчёты.</strong> Стоимость указанного ТС определена соглашением сторон и составляет ${priceFormatted}. Оплата производится Покупателем в полном объёме при подписании настоящего Договора.</p>

      <p><strong>3. Гарантии Продавца.</strong> Продавец гарантирует, что на момент заключения Договора указанное ТС принадлежит ему на праве собственности, не продано, не заложено, в споре, розыске и под арестом (запретом на регистрационные действия) не состоит, свободно от прав третьих лиц.</p>

      <p><strong>4. Передача ТС и переход права собственности.</strong> Право собственности на ТС переходит к Покупателю с момента подписания настоящего Договора и передачи ТС. Настоящий Договор составлен в трёх экземплярах, имеющих равную юридическую силу: по одному для Продавца, Покупателя и для представления в органы ГИБДД.</p>

      <div class="doc-sigs">
        <div class="sig-box">
          <strong>Продавец:</strong><br/>
          ${valOrBlank(s.sellerName, 'ФИО Продавца')}<br/>
          Денежные средства в сумме ${priceNum > 0 ? priceNum.toLocaleString('ru-RU') + ' ₽' : '___________'} получил полностью.
          <div class="sig-line"></div>
          <small>подпись / расшифровка</small>
        </div>
        <div class="sig-box">
          <strong>Покупатель:</strong><br/>
          ${valOrBlank(s.buyerName, 'ФИО Покупателя')}<br/>
          Транспортное средство и документы получил, претензий не имею.
          <div class="sig-line"></div>
          <small>подпись / расшифровка</small>
        </div>
      </div>
    `;
  }

  function buildActHtml(s) {
    const priceNum = Number(s.dealPrice) || 0;
    return `
      <h2>Акт приёма-передачи транспортного средства</h2>
      <div class="doc-sub">Приложение к Договору купли-продажи от ${formatRuDate(s.dealDate)}</div>
      <div class="doc-meta">
        <span>${valOrBlank(s.dealCity, 'г. _______________')}</span>
        <span>${formatRuDate(s.dealDate)}</span>
      </div>

      <p>
        Мы, нижеподписавшиеся: <strong>Продавец</strong> ${valOrBlank(s.sellerName, 'ФИО Продавца')} и
        <strong>Покупатель</strong> ${valOrBlank(s.buyerName, 'ФИО Покупателя')}, составили настоящий Акт о том, что
        в соответствии с Договором купли-продажи от ${formatRuDate(s.dealDate)} Продавец передал, а Покупатель принял
        автомобиль ${valOrBlank(s.carMakeModel)}, VIN / № кузова ${valOrBlank((s.carVin || '').toUpperCase())},
        ${valOrBlank(s.carYear, '____')} г.в., цвет ${valOrBlank(s.carColor, '______')}, гос. рег. знак ${valOrBlank((s.carPlate || '').toUpperCase(), 'отсутствует')}.
      </p>

      <table class="doc-table">
        <tr><td>Показания одометра на момент передачи</td><td>${valOrBlank(s.carMileage, '__________')} км</td></tr>
        <tr><td>Переданные документы</td><td>${s.ptsType === 'epts' ? 'Выписка из ЭПТС (переоформление в СЭП)' : 'Оригинал ПТС'}, СТС (при наличии), ДКП</td></tr>
        <tr><td>Комплект ключей и доп. имущество</td><td>${valOrBlank(s.carKeys, '2 ключа')}</td></tr>
      </table>

      <p>
        <strong>Финансовые расчёты:</strong> Покупатель уплатил, а Продавец получил в полном объёме денежные средства в размере
        ${priceNum > 0 ? `<strong>${priceNum.toLocaleString('ru-RU')} руб. 00 коп.</strong> (${esc(rubToWords(priceNum))})` : '<span class="blank-line">____________________</span>'}.
        Взаимных финансовых и технических претензий стороны на момент передачи не имеют. Риск случайной гибели и ответственность за ТС переходят к Покупателю с момента подписания настоящего Акта.
      </p>

      <div class="doc-sigs">
        <div class="sig-box">
          <strong>ТС и документы сдал (Продавец):</strong><br/>
          ${valOrBlank(s.sellerName, 'ФИО Продавца')}
          <div class="sig-line"></div>
          <small>подпись / дата</small>
        </div>
        <div class="sig-box">
          <strong>ТС и документы принял (Покупатель):</strong><br/>
          ${valOrBlank(s.buyerName, 'ФИО Покупателя')}
          <div class="sig-line"></div>
          <small>подпись / дата</small>
        </div>
      </div>
    `;
  }

  function buildDepositHtml(s, copyLabel) {
    const priceNum = Number(s.dealPrice) || 0;
    const depNum = Number(s.depositAmount) || 0;
    const restNum = Math.max(0, priceNum - depNum);
    return `
      <h2>Соглашение о задатке при покупке автомобиля</h2>
      <div class="doc-sub">${copyLabel ? esc(copyLabel) : 'В соответствии со ст. 380–381 Гражданского кодекса РФ'}</div>
      <div class="doc-meta">
        <span>${valOrBlank(s.dealCity, 'г. _______________')}</span>
        <span>${formatRuDate(s.dealDate)}</span>
      </div>

      <p>
        <strong>Продавец:</strong> ${valOrBlank(s.sellerName, 'ФИО Продавца')}, паспорт ${valOrBlank(s.sellerPassNum, '____ ______')},
        выдан ${valOrBlank(s.sellerPassBy, 'кем выдан')} ${s.sellerPassDate ? 'от ' + esc(s.sellerPassDate) : ''},
        адрес: ${valOrBlank(s.sellerAddr, 'адрес регистрации')}, и
        <strong>Покупатель:</strong> ${valOrBlank(s.buyerName, 'ФИО Покупателя')}, паспорт ${valOrBlank(s.buyerPassNum, '____ ______')},
        выдан ${valOrBlank(s.buyerPassBy, 'кем выдан')} ${s.buyerPassDate ? 'от ' + esc(s.buyerPassDate) : ''},
        адрес: ${valOrBlank(s.buyerAddr, 'адрес регистрации')}, заключили настоящее Соглашение:
      </p>

      <p><strong>1. Предмет и сумма задатка.</strong> В обеспечение обязательств по заключению основного Договора купли-продажи автомобиля
      ${valOrBlank(s.carMakeModel)}, VIN / кузов ${valOrBlank((s.carVin || '').toUpperCase())}, ${valOrBlank(s.carYear, '____')} г.в.,
      Покупатель передаёт, а Продавец получает задаток в размере
      ${depNum > 0 ? `<strong>${depNum.toLocaleString('ru-RU')} руб. 00 коп.</strong> (${esc(rubToWords(depNum))})` : '<span class="blank-line">________________ руб.</span>'}.</p>

      <p><strong>2. Общая стоимость и срок сделки.</strong> Согласованная сторонами окончательная стоимость автомобиля составляет
      ${priceNum > 0 ? `<strong>${priceNum.toLocaleString('ru-RU')} руб. 00 коп.</strong> (${esc(rubToWords(priceNum))})` : '<span class="blank-line">________________ руб.</span>'}.
      Оставшаяся сумма ${restNum > 0 ? `<strong>${restNum.toLocaleString('ru-RU')} руб. 00 коп.</strong>` : '______________'} подлежит оплате при подписании ДКП в срок до <strong>${formatRuDate(s.depositDeadline)}</strong>.</p>

      <p><strong>3. Последствия неисполнения (ст. 381 ГК РФ).</strong> Если сделка не состоится по вине Покупателя, задаток остаётся у Продавца. Если сделка не состоится по вине Продавца (включая обнаружение скрытого залога, запрета ГИБДД или несоответствия документов/кВт), Продавец обязан вернуть Покупателю задаток в двойном размере (либо в полном объёме по соглашению сторон).</p>

      <div class="doc-sigs">
        <div class="sig-box">
          <strong>Задаток получил (Продавец):</strong><br/>
          ${valOrBlank(s.sellerName, 'ФИО Продавца')}
          <div class="sig-line"></div>
          <small>подпись / расшифровка</small>
        </div>
        <div class="sig-box">
          <strong>Задаток передал (Покупатель):</strong><br/>
          ${valOrBlank(s.buyerName, 'ФИО Покупателя')}
          <div class="sig-line"></div>
          <small>подпись / расшифровка</small>
        </div>
      </div>
    `;
  }

  function buildReceiptHtml(s) {
    const priceNum = Number(s.dealPrice) || 0;
    return `
      <h2>Расписка в получении денежных средств</h2>
      <div class="doc-sub">К Договору купли-продажи транспортного средства от ${formatRuDate(s.dealDate)}</div>
      <div class="doc-meta">
        <span>${valOrBlank(s.dealCity, 'г. _______________')}</span>
        <span>${formatRuDate(s.dealDate)}</span>
      </div>

      <p>
        Я, ${valOrBlank(s.sellerName, 'ФИО Продавца')}, дата рождения ${valOrBlank(s.sellerDob, '__.__.____')},
        паспорт ${valOrBlank(s.sellerPassNum, '____ ______')}, выдан ${valOrBlank(s.sellerPassBy, 'кем выдан')}
        ${s.sellerPassDate ? 'от <strong>' + esc(s.sellerPassDate) + '</strong>' : ''},
        зарегистрированный(ая) по адресу: ${valOrBlank(s.sellerAddr, 'адрес регистрации')},
      </p>

      <p>
        получил(а) от гражданина(ки) ${valOrBlank(s.buyerName, 'ФИО Покупателя')}, паспорт ${valOrBlank(s.buyerPassNum, '____ ______')},
        денежные средства в размере ${priceNum > 0 ? `<strong>${priceNum.toLocaleString('ru-RU')} руб. 00 коп.</strong> (${esc(rubToWords(priceNum))})` : '<span class="blank-line">____________________</span>'}
        в счёт полной оплаты за проданное транспортное средство:
      </p>

      <table class="doc-table">
        <tr><td>Марка, модель / год / цвет</td><td>${valOrBlank(s.carMakeModel)} · ${valOrBlank(s.carYear, '____')} г. · ${valOrBlank(s.carColor, '______')}</td></tr>
        <tr><td>VIN / Номер кузова</td><td>${valOrBlank((s.carVin || '').toUpperCase())}</td></tr>
        <tr><td>ПТС / ЭПТС</td><td>${valOrBlank(s.carPtsNum)}</td></tr>
      </table>

      <p>
        Денежные средства получены мной полностью, в момент подписания настоящей расписки. Финансовых претензий к Покупателю не имею. Настоящая расписка составлена добровольно, в здравом уме и твёрдой памяти.
      </p>

      <div class="doc-sigs">
        <div class="sig-box">
          <strong>Денежные средства получил(а) полностью:</strong><br/>
          ${valOrBlank(s.sellerName, 'ФИО Продавца')}
          <div class="sig-line"></div>
          <small>подпись / расшифровка / дата</small>
        </div>
        <div class="sig-box">
          <strong>Денежные средства передал(а):</strong><br/>
          ${valOrBlank(s.buyerName, 'ФИО Покупателя')}
          <div class="sig-line"></div>
          <small>подпись / расшифровка / дата</small>
        </div>
      </div>
    `;
  }

  function update() {
    const s = readState();

    // Update price words hint
    const priceHint = document.getElementById('priceWordsHint');
    const pNum = Number(s.dealPrice) || 0;
    if (pNum > 0) {
      priceHint.textContent = `Прописью: ${rubToWords(pNum)}`;
      priceHint.className = 'dkp-hint is-ok';
    } else {
      priceHint.textContent = 'Сумма прописью появится автоматически после ввода цены.';
      priceHint.className = 'dkp-hint';
    }

    const depHint = document.getElementById('depositWordsHint');
    const depNum = Number(s.depositAmount) || 0;
    if (depHint) {
      depHint.textContent = depNum > 0 ? `Прописью: ${rubToWords(depNum)}` : 'Введите сумму задатка (например, 50 000 ₽)';
    }

    const depRow = document.getElementById('depositExtraRow');
    if (depRow) depRow.hidden = activeDocMode !== 'deposit';

    // Validate VIN
    const vin = (s.carVin || '').trim().toUpperCase();
    const vinHint = document.getElementById('vinHint');
    if (!vin) {
      vinHint.textContent = 'Стандартный VIN — 17 символов (или номер кузова для правого руля JP)';
      vinHint.className = 'dkp-hint';
    } else if (/[IOQ]/.test(vin)) {
      vinHint.textContent = 'Внимание: в стандартном VIN не бывает букв I, O, Q (перепроверьте с ПТС/СТС)';
      vinHint.className = 'dkp-hint is-warn';
    } else if (vin.length === 17) {
      vinHint.textContent = 'VIN корректной длины: ровно 17 символов';
      vinHint.className = 'dkp-hint is-ok';
    } else {
      vinHint.textContent = `Введено символов: ${vin.length} (для стандартного VIN нужно 17, для японского фрейма допустимо 9–14)`;
      vinHint.className = 'dkp-hint';
    }

    // Live single-page preview + full print bundle depending on activeDocMode
    const pages = [];
    if (activeDocMode === 'deposit') {
      document.getElementById('livePreview').innerHTML = buildDepositHtml(s, 'Соглашение о задатке · Предпросмотр');
      pages.push(`<div class="print-page">${buildDepositHtml(s, 'Экземпляр №1 — для Покупателя')}</div>`);
      pages.push(`<div class="print-page">${buildDepositHtml(s, 'Экземпляр №2 — для Продавца')}</div>`);
    } else if (activeDocMode === 'receipt') {
      document.getElementById('livePreview').innerHTML = buildReceiptHtml(s);
      pages.push(`<div class="print-page">${buildReceiptHtml(s)}</div>`);
    } else {
      document.getElementById('livePreview').innerHTML = buildContractHtml(s, 'Экземпляр №1 · Предпросмотр');
      if (s.optThreeCopies) {
        pages.push(`<div class="print-page">${buildContractHtml(s, 'Экземпляр №1 — для ГИБДД')}</div>`);
        pages.push(`<div class="print-page">${buildContractHtml(s, 'Экземпляр №2 — для Покупателя')}</div>`);
        pages.push(`<div class="print-page">${buildContractHtml(s, 'Экземпляр №3 — для Продавца')}</div>`);
      } else {
        pages.push(`<div class="print-page">${buildContractHtml(s, 'Экземпляр ДКП')}</div>`);
      }
      if (s.optIncludeAct) {
        pages.push(`<div class="print-page">${buildActHtml(s)}</div>`);
      }
    }
    document.getElementById('printBundle').innerHTML = pages.join('');

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {}
  }

  // Bind inputs
  for (const id of FIELD_IDS) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    }
  }
  document.getElementById('optThreeCopies').addEventListener('change', update);
  document.getElementById('optIncludeAct').addEventListener('change', update);

  // Print buttons
  const doPrint = () => {
    update();
    window.print();
  };
  document.getElementById('printPdfBtn').addEventListener('click', doPrint);
  document.getElementById('printPdfBtnTop').addEventListener('click', doPrint);

  document.getElementById('docModePills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.m-pill');
    if (!btn) return;
    activeDocMode = btn.dataset.doc || 'dkp';
    document.querySelectorAll('#docModePills .m-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    update();
  });

  // Demo fill
  document.getElementById('fillDemoBtn').addEventListener('click', () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    writeState({
      dealCity: 'г. Москва',
      dealDate: today,
      dealPrice: '2350000',
      depositAmount: '50000',
      depositDeadline: nextWeek,
      sellerName: 'Иванов Иван Иванович',
      sellerDob: '15.04.1988',
      sellerPassNum: '4512 345678',
      sellerPassDate: '20.05.2015',
      sellerPhone: '+7 (999) 123-45-67',
      sellerPassBy: 'ГУ МВД России по г. Москве',
      sellerAddr: 'г. Москва, ул. Профсоюзная, д. 24, кв. 15',
      buyerName: 'Петров Алексей Сергеевич',
      buyerDob: '03.11.1993',
      buyerPassNum: '4618 901234',
      buyerPassDate: '11.12.2018',
      buyerPhone: '+7 (916) 765-43-21',
      buyerPassBy: 'ОВД по району Хамовники г. Москвы',
      buyerAddr: 'Московская обл., г. Химки, ул. Ленинградская, д. 10, кв. 42',
      carMakeModel: 'Mazda CX-5 2.0',
      carVin: 'JMZKF6W7A00548291',
      carYear: '2022',
      carColor: 'Белый перламутр',
      carPlate: 'отсутствует',
      carEngine: 'PE 31204589',
      carBodyType: 'Легковой, категория B',
      ptsType: 'epts',
      carPtsNum: '164302019845120',
      carPtsDate: '14.12.2026',
      carPtsBy: 'АО «Электронный паспорт»',
      carSts: 'не выдавалось (первая постановка на учёт)',
      carMileage: '31 200',
      carKeys: '2 смарт-ключа, сервисная книжка'
    });
    update();
  });

  // Clear all & wipe localStorage
  document.getElementById('clearDkpBtn').addEventListener('click', () => {
    const empty = {};
    for (const id of FIELD_IDS) empty[id] = '';
    empty.carBodyType = 'Легковой, категория B';
    empty.ptsType = 'epts';
    empty.dealDate = new Date().toISOString().slice(0, 10);
    writeState(empty);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    update();
  });

  // Init from draft or today's date
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      writeState(JSON.parse(saved));
    } else {
      document.getElementById('dealDate').value = new Date().toISOString().slice(0, 10);
    }
  } catch {
    document.getElementById('dealDate').value = new Date().toISOString().slice(0, 10);
  }

  // Prefill from catalog query string (?car=...&price=...&year=...)
  const sp = new URLSearchParams(window.location.search);
  if (sp.get('car')) document.getElementById('carMakeModel').value = sp.get('car');
  if (sp.get('price')) document.getElementById('dealPrice').value = sp.get('price');
  if (sp.get('year')) document.getElementById('carYear').value = sp.get('year');

  update();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
