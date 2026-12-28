(() => {
  const KW_LIMIT_ICE = 117.68;
  const KW_LIMIT_EV = 58.84;

  const MOTORS = [
    // KOREA
    { market: 'kr', brand: 'Kia', model: 'Seltos 2.0', engine: 'G4NH 2.0 MPI', cc: 1999, kw: 109.6, elecKw: 0, hp: 149, fuel: 'ice', price: 18500000, cur: 'KRW', rf: 2650000,
      notes: 'Один из самых ликвидных проходных кроссоверов из Кореи. Запас 8,08 кВт до порога — без споров на таможне.',
      tip: 'Проверьте в корейском техпаспорте (자동차등록증), что это 2.0 G4NH (109,6 кВт), а не турбо 1.6 T-GDI (198 л.с.).' },
    { market: 'kr', brand: 'Hyundai', model: 'Avante / Elantra 1.6', engine: 'G4FM 1.6 Smartstream', cc: 1598, kw: 90.5, elecKw: 0, hp: 123, fuel: 'ice', price: 15900000, cur: 'KRW', rf: 2350000,
      notes: 'Массовый корейский седан с железным льготным утилем 5 200 ₽ и доступным обслуживанием.',
      tip: 'Проверяйте отчёт Encar по страховым выплатам (보험이력) и отсутствие прокатной истории.' },
    { market: 'kr', brand: 'Kia', model: 'K3 / Cerato 1.6', engine: 'G4FM 1.6 MPI', cc: 1598, kw: 90.5, elecKw: 0, hp: 123, fuel: 'ice', price: 14200000, cur: 'KRW', rf: 2180000,
      notes: 'Дешевле Avante на 100–150 тыс. ₽ при идентичной технике. Уверенная льгота.',
      tip: 'Избегайте версии GT 1.6T (204 л.с.) — она сразу попадает под коммерческий утиль.' },
    { market: 'kr', brand: 'Hyundai', model: 'Tucson NX4 2.0 MPI', engine: 'G4NL 2.0 Smartstream', cc: 1999, kw: 114.7, elecKw: 0, hp: 156, fuel: 'ice', price: 20800000, cur: 'KRW', rf: 2990000,
      notes: 'Атмосферный 2.0 на 156 л.с. (114,7 кВт) + классический автомат — один из главных хитов 2026 года.',
      tip: 'Осторожно: версии 1.6 Turbo (180 л.с.) и 2.0 Diesel (186 л.с.) идут на коммерческий утильсбор.' },
    { market: 'kr', brand: 'Kia', model: 'K5 DL3 2.0 LPi (Газ)', engine: 'L4NA 2.0 LPi', cc: 1999, kw: 107.4, elecKw: 0, hp: 146, fuel: 'ice', price: 17400000, cur: 'KRW', rf: 2680000,
      notes: 'Заводской газ LPi (107,4 кВт / 146 л.с.) уверенно проходит под льготу 5 200 ₽, в отличие от пограничного бензинового 2.0.',
      tip: 'Обязательно проверяйте CarHistory на отсутствие использования в такси/прокате (용도이력).' },
    { market: 'kr', brand: 'Kia', model: 'K5 DL3 2.0 MPI (Бензин)', engine: 'G4PE 2.0 Smartstream (117,68 кВт)', cc: 1999, kw: 117.68, elecKw: 0, hp: 160, fuel: 'ice', price: 18600000, cur: 'KRW', rf: 2800000,
      notes: 'ПОГРАНИЧНАЯ ЗОНА: ровно 160 л.с. (117,68 кВт). В части каталогов округляют до 118 кВт — высокий риск коммерческого утиля!',
      tip: 'Запрашивайте фото регистрационного свидетельства (등록증) с точными кВт ДО внесения задатка.' },
    { market: 'kr', brand: 'Kia', model: 'Sportage NQ5 2.0 LPi', engine: 'L4NA 2.0 LPi', cc: 1999, kw: 107.4, elecKw: 0, hp: 146, fuel: 'ice', price: 21500000, cur: 'KRW', rf: 3150000,
      notes: 'Крупный кроссовер нового поколения, который проходит под льготный утиль благодаря заводскому ГБО 146 л.с.',
      tip: 'Убедитесь, что в вашем городе обслуживают корейскую систему жидкого впрыска пропана LPi.' },
    { market: 'kr', brand: 'Hyundai', model: 'Kona 2.0', engine: 'G4NH 2.0 MPI', cc: 1999, kw: 109.6, elecKw: 0, hp: 149, fuel: 'ice', price: 17900000, cur: 'KRW', rf: 2550000,
      notes: 'Компактный кроссовер с опцией полного привода AWD и богатыми ассистентами.',
      tip: 'Берите именно 2.0 атмо (109,6 кВт), а не 1.6 Turbo.' },
    { market: 'kr', brand: 'KG Mobility (SsangYong)', model: 'Tivoli 1.5T', engine: '1.5 T-GDI (120 кВт — ЛОВУШКА)', cc: 1497, kw: 120.0, elecKw: 0, hp: 163, fuel: 'ice', price: 13500000, cur: 'KRW', rf: 2200000,
      notes: 'ЛОВУШКА: мотор всего 1.5 л, но 120 кВт (163 л.с.) превышают лимит 117,68 кВт → полный коммерческий утиль!',
      tip: 'Под льготу берите только атмосферный 1.6 (126 л.с.), а не турбо 1.5T.' },
    { market: 'kr', brand: 'Kia', model: 'Carnival KA4 2.2D', engine: 'D4HE 2.2 CRDi (148 кВт)', cc: 2151, kw: 148.0, elecKw: 0, hp: 202, fuel: 'ice', price: 31500000, cur: 'KRW', rf: 5450000,
      notes: 'КОММЕРЧЕСКИЙ УТИЛЬ: 202 л.с. (148 кВт) выше лимита — закладывайте коммерческий сбор (~1,4+ млн ₽).',
      tip: 'Даже с коммерческим утилем ухоженный Carnival часто выходит выгоднее битых вариантов в РФ.' },

    // CHINA
    { market: 'cn', brand: 'Mazda', model: 'CX-5 2.0 (CN)', engine: 'PE 2.0 SkyActiv-G (CN)', cc: 1998, kw: 114.0, elecKw: 0, hp: 155, fuel: 'ice', price: 114000, cur: 'CNY', rf: 3100000,
      notes: 'Абсолютный хит 2026 года: классический 6AT, 114 кВт (155 л.с.) в заводском сертификате — чистая льгота 5 200 ₽.',
      tip: 'В китайском сертификате соответствия (合格证) для 2.0 SkyActiv всегда указано ровно 114 кВт.' },
    { market: 'cn', brand: 'Mazda', model: '3 Axela 2.0 (CN)', engine: 'PE 2.0 SkyActiv-G (116 кВт)', cc: 1998, kw: 116.0, elecKw: 0, hp: 158, fuel: 'ice', price: 87000, cur: 'CNY', rf: 2550000,
      notes: 'ПОГРАНИЧНАЯ ЗОНА (116,0 кВт): проходит под льготу 5 200 ₽ с запасом 1,68 кВт. Один из самых надёжных седанов до 2,1 млн ₽.',
      tip: 'Сверьте графу 功率 (кВт) в китайском инвойсе — должно быть ровно 116 кВт.' },
    { market: 'cn', brand: 'Volkswagen', model: 'T-Roc / Golf / Lamando 1.5 TSI', engine: 'EA211 Evo2 1.5 TSI (118 кВт — ЛОВУШКА!)', cc: 1498, kw: 118.0, elecKw: 0, hp: 160.4, fuel: 'ice', price: 108000, cur: 'CNY', rf: 2850000,
      notes: 'ГЛАВНАЯ ЛОВУШКА 2026: в объявлениях пишут «160 л.с.», но по китайскому инвойсу там 118 кВт (160,44 л.с.) — перебор на 0,32 кВт и коммерческий утиль +1,4 млн ₽!',
      tip: 'Для льготного утиля берите только прежний мотор EA211 1.4 TSI (110 кВт / 150 л.с.).' },
    { market: 'cn', brand: 'Skoda', model: 'Karoq / Kamiq 1.4 TSI', engine: 'EA211 1.4 TSI (CSS / DJS)', cc: 1395, kw: 110.0, elecKw: 0, hp: 150, fuel: 'ice', price: 92000, cur: 'CNY', rf: 2450000,
      notes: 'Правильный VAG для льготы: 110 кВт (150 л.с.), объём 1395 см³ (минимальная пошлина 1.7 €/см³) и утиль 5 200 ₽.',
      tip: 'В инвойсе ищите индекс двигателя CSS или DJS и ровно 110 кВт.' },
    { market: 'cn', brand: 'Audi', model: 'A3L / Q2L 35 TFSI (1.4T)', engine: 'EA211 1.4 TFSI (110 кВт)', cc: 1395, kw: 110.0, elecKw: 0, hp: 150, fuel: 'ice', price: 129000, cur: 'CNY', rf: 2950000,
      notes: 'Немецкий премиум с пошлиной до 1.5 л (1.7 €/см³) и льготным утилем 5 200 ₽. Удлинённая база A3L.',
      tip: 'С 2024–2025 г. часть A3 перешла на 1.5 TFSI (118 кВт — ловушка!). Берите строго 1.4 TFSI 110 кВт.' },
    { market: 'cn', brand: 'BMW', model: 'X1 sDrive20Li (1.5T)', engine: 'B38A15C 1.5T (103–115 кВт)', cc: 1499, kw: 115.0, elecKw: 0, hp: 156, fuel: 'ice', price: 134000, cur: 'CNY', rf: 3250000,
      notes: 'Проходной премиальный кроссовер: объём 1499 см³ (1.7 €/см³) и 103 или 115 кВт — проходит по льготе.',
      tip: '2.0T (150 кВт) уже не проходит — берите строго 1.5T с проверкой кВт в сертификате.' },
    { market: 'cn', brand: 'Toyota', model: 'Corolla / Levin 1.5 (CN)', engine: 'M15A 1.5 (89 кВт)', cc: 1490, kw: 89.0, elecKw: 0, hp: 121, fuel: 'ice', price: 74000, cur: 'CNY', rf: 2080000,
      notes: 'Максимально доступная свежая леворульная Toyota: до 1.5 л (1.7 €/см³) и 89 кВт — огромный запас.',
      tip: 'Если нужен 4-цилиндровый мотор — смотрите 1.2T (85 кВт / 116 л.с.), тоже до 1.5 л и проходит.' },
    { market: 'cn', brand: 'Toyota', model: 'RAV4 / Wildlander 2.0 (CN)', engine: 'M20D-FKS 2.0 (126 кВт — 171 л.с.)', cc: 1987, kw: 126.0, elecKw: 0, hp: 171, fuel: 'ice', price: 132000, cur: 'CNY', rf: 3850000,
      notes: 'ВАЖНО: китайский RAV4 2.0 выдаёт 171 л.с. (126 кВт), а не старые российские 149 л.с.! Под льготу НЕ проходит.',
      tip: 'Считайте с коммерческим утилем (~1,4 млн ₽) или смотрите Mazda CX-5 2.0 (114 кВт) в том же бюджете.' },
    { market: 'cn', brand: 'Toyota', model: 'Camry 2.0 Hybrid (CN)', engine: 'M20F + Электромотор (Парал. гибрид)', cc: 1987, kw: 112.0, elecKw: 45.0, hp: 152, fuel: 'parallel', price: 138000, cur: 'CNY', rf: 3900000,
      notes: 'ЛОВУШКА ГИБРИДА: один ДВС — 112 кВт, но ФТС суммирует ДВС + 30-мин электромотор (112 + 45 = 157 кВт > 117,68 кВт) → ком. утиль!',
      tip: 'Для любого параллельного гибрида требуйте предварительный расчёт суммарных кВт по базе СБКТС.' },
    { market: 'cn', brand: 'Volkswagen', model: 'Bora / Lavida 1.5 (Атмо)', engine: 'EA211 1.5 MPI + 6AT Aisin', cc: 1498, kw: 83.0, elecKw: 0, hp: 113, fuel: 'ice', price: 71000, cur: 'CNY', rf: 1990000,
      notes: 'Неубиваемый атмосферник + 6-ступенчатый автомат Aisin, пошлина 1.7 €/см³ и льготный утиль 5 200 ₽.',
      tip: 'Отличный вариант под ключ в бюджете 1,55–1,7 млн ₽.' },
    { market: 'cn', brand: 'Geely', model: 'Coolray / Binyue 1.5 (Атмо)', engine: 'BHE15-AFD 1.5 (93 кВт)', cc: 1499, kw: 93.0, elecKw: 0, hp: 126, fuel: 'ice', price: 66000, cur: 'CNY', rf: 1920000,
      notes: '4-цилиндровый атмосферный кроссовер до 1,55 млн ₽ под ключ. Турбоверсии (181 л.с.) идут на ком. утиль.',
      tip: 'Смотрите именно атмосферную версию 93 кВт (126 л.с.), а не 1.5T (133 кВт).' },
    { market: 'cn', brand: 'Geely', model: 'Monjaro / Xingyue L 2.0T', engine: 'JLH-4G20TDB 2.0T (175 кВт)', cc: 1969, kw: 175.0, elecKw: 0, hp: 238, fuel: 'ice', price: 138000, cur: 'CNY', rf: 4250000,
      notes: 'КОММЕРЧЕСКИЙ УТИЛЬ: 238 л.с. (175 кВт) — льготы нет, утильсбор добавляет ~1,4 млн ₽.',
      tip: 'Сравнивайте итоговую смету с уже растаможенными авто в наличии в РФ.' },
    { market: 'cn', brand: 'Zeekr', model: '001 WE 100 kWh (EV)', engine: 'Электромотор 200 кВт (30-мин > 58,84 кВт)', cc: 0, kw: 200.0, elecKw: 0, hp: 272, fuel: 'ev', price: 178000, cur: 'CNY', rf: 4850000,
      notes: 'ЭЛЕКТРО: 15% пошлина + акциз + НДС 20% + коммерческий утильсбор (т.к. 30-минутная мощность выше 58,84 кВт).',
      tip: 'Уточняйте 30-минутную мощность электромотора по СБКТС до оплаты.' },

    // JAPAN
    { market: 'jp', brand: 'Honda', model: 'Stepwgn 1.5 Turbo (RP3/RP6)', engine: 'L15B 1.5 VTEC Turbo', cc: 1496, kw: 110.3, elecKw: 0, hp: 150, fuel: 'ice', price: 2380000, cur: 'JPY', rf: 2550000,
      notes: 'Король семейных минивэнов: 1496 см³ (минимальная пошлина 1.7 €/см³), 110,3 кВт (150 л.с.) и льгота 5 200 ₽.',
      tip: 'Берите чистый бензин 1.5T — он не попадает под японские санкции на экспорт гибридов.' },
    { market: 'jp', brand: 'Honda', model: 'Freed 1.5 (GB5/GB6)', engine: 'L15B 1.5 i-VTEC', cc: 1496, kw: 95.0, elecKw: 0, hp: 129, fuel: 'ice', price: 1680000, cur: 'JPY', rf: 1980000,
      notes: 'Компактвэн на 6–7 мест с опцией 4WD, дешёвой пошлиной и 100% льготным утилем.',
      tip: 'Проверяйте аукционный лист USS/TAA (оценка от 4 баллов, без R/RA и коррозии днища).' },
    { market: 'jp', brand: 'Honda', model: 'Vezel 1.5 (RV3/RV4)', engine: 'L15Z 1.5 i-VTEC', cc: 1496, kw: 87.0, elecKw: 0, hp: 118, fuel: 'ice', price: 1940000, cur: 'JPY', rf: 2290000,
      notes: 'Свежее поколение с минимальной пошлиной 1.7 €/см³, 87 кВт и прямым вывозом без санкций (не гибрид).',
      tip: 'Бензиновая комплектация G везётся напрямую и существенно дешевле гибрида e:HEV.' },
    { market: 'jp', brand: 'Honda', model: 'Fit 1.5 (GR1/GR2)', engine: 'L15Z / L13B (1.3 / 1.5)', cc: 1496, kw: 87.0, elecKw: 0, hp: 118, fuel: 'ice', price: 1250000, cur: 'JPY', rf: 1650000,
      notes: 'Рациональный городской хэтчбек 2021–2023 гг. под ключ ~1,25–1,38 млн ₽ с оценкой 4.5 балла.',
      tip: 'Выбирайте бензиновый GR1/GR2 (не e:HEV) для простой прямой доставки.' },
    { market: 'jp', brand: 'Toyota', model: 'Yaris Cross 1.5 (MXPB10)', engine: 'M15A-FKS 1.5 (88 кВт)', cc: 1490, kw: 88.0, elecKw: 0, hp: 120, fuel: 'ice', price: 1820000, cur: 'JPY', rf: 2150000,
      notes: 'Высокий клиренс, свежий кузов, минимальная пошлина 1.7 €/см³ и льгота 5 200 ₽. Есть версии 4WD.',
      tip: 'Негибридный M15A везётся из Японии напрямую без санкционного транзита.' },
    { market: 'jp', brand: 'Toyota', model: 'Raize 1.0 Turbo (A200A/A210A)', engine: '1KR-VET 1.0 Turbo', cc: 996, kw: 72.0, elecKw: 0, hp: 98, fuel: 'ice', price: 1560000, cur: 'JPY', rf: 1850000,
      notes: 'Ультранизкая пошлина 1.5 €/см³ (до 1000 см³!), кроссоверная посадка, опция 4WD и льготный утиль.',
      tip: 'Ищите комплектацию Z с круговым обзором и адаптивным круизом.' },
    { market: 'jp', brand: 'Subaru', model: 'Impreza / XV 1.6 AWD (GT3)', engine: 'FB16 1.6 Boxer AWD', cc: 1599, kw: 85.0, elecKw: 0, hp: 115, fuel: 'ice', price: 1420000, cur: 'JPY', rf: 1850000,
      notes: 'Постоянный полный привод Subaru, система EyeSight и льготный утиль 5 200 ₽.',
      tip: 'Учтите, что 1599 см³ попадает в ставку 2.5 €/см³ (а не 1.7 €/см³ как у 1.5 л).' },
    { market: 'jp', brand: 'Mazda', model: 'CX-30 2.0 (DMEP)', engine: 'PE-VPS 2.0 SkyActiv-G (115 кВт)', cc: 1997, kw: 115.0, elecKw: 0, hp: 156, fuel: 'ice', price: 2150000, cur: 'JPY', rf: 2750000,
      notes: 'Японская сборка, премиальный салон и 115 кВт (льгота 5 200 ₽), но объём 2.0 л попадает под санкционный транзит.',
      tip: 'Закладывайте +60–90 тыс. ₽ к базовой логистике за транзитный вывоз моторов >1.9 л из Японии.' },
    { market: 'jp', brand: 'Suzuki', model: 'Jimny Sierra 1.5 (JB74W)', engine: 'K15B 1.5 (75 кВт)', cc: 1460, kw: 75.0, elecKw: 0, hp: 102, fuel: 'ice', price: 2250000, cur: 'JPY', rf: 2650000,
      notes: 'Культовый рамный внедорожник с понижайкой: 1460 см³ (1.7 €/см³), 75 кВт и льготный утиль 5 200 ₽.',
      tip: 'Не путайте с кей-каром Jimny 0.66T (JB64) — оба проходные, но Sierra 1.5 шире и бодрее на трассе.' }
  ];

  function classify(m) {
    const isEv = m.fuel === 'ev' || m.fuel === 'series';
    const limit = isEv ? KW_LIMIT_EV : KW_LIMIT_ICE;
    const totalKw = Number((m.kw + (m.fuel === 'parallel' ? m.elecKw : 0)).toFixed(2));
    if (totalKw > limit || (!isEv && m.cc > 3000)) return { status: 'trap', totalKw, limit };
    const warnFrom = isEv ? 57.0 : 116.0;
    if (totalKw >= warnFrom) return { status: 'caution', totalKw, limit };
    return { status: 'pass', totalKw, limit };
  }

  const enriched = MOTORS.map((m) => ({ ...m, ...classify(m) }));
  let activeMarket = 'all';
  let activeStatus = 'all';
  let query = '';

  const cntAll = document.getElementById('cntAll');
  const cntPass = document.getElementById('cntPass');
  const cntCaution = document.getElementById('cntCaution');
  const cntTrap = document.getElementById('cntTrap');
  cntAll.textContent = enriched.length;
  cntPass.textContent = enriched.filter((x) => x.status === 'pass').length;
  cntCaution.textContent = enriched.filter((x) => x.status === 'caution').length;
  cntTrap.textContent = enriched.filter((x) => x.status === 'trap').length;

  const grid = document.getElementById('motorsGrid');

  function render() {
    const q = query.trim().toLowerCase();
    const list = enriched.filter((m) => {
      if (activeMarket !== 'all' && m.market !== activeMarket) return false;
      if (activeStatus !== 'all' && m.status !== activeStatus) return false;
      if (q) {
        const hay = `${m.brand} ${m.model} ${m.engine} ${m.notes} ${m.tip}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="motor-card"><p class="motor-note">По вашему запросу моторов не найдено. Попробуйте очистить поиск.</p></div>';
      return;
    }

    const marketLabels = { cn: 'CN · Китай', kr: 'KR · Корея', jp: 'JP · Япония' };
    grid.innerHTML = list.map((m) => {
      const badgeCls = m.status === 'pass' ? 'is-pass' : m.status === 'caution' ? 'is-caution' : 'is-trap';
      const footLabel =
        m.status === 'pass'
          ? '<span style="color:var(--ok-light);font-weight:600">Льготный утиль 5 200 ₽ (3–5 лет)</span>'
          : m.status === 'caution'
          ? '<span style="color:var(--caution-light);font-weight:600">На грани — сверьте кВт в инвойсе</span>'
          : '<span style="color:var(--warn-light);font-weight:600">Коммерческий утильсбор 2026</span>';

      const params = new URLSearchParams({
        country: m.market,
        price: String(m.price),
        cur: m.cur,
        age: 'mid',
        fuel: m.fuel,
        cc: String(m.cc),
        power: String(m.kw),
        unit: 'kw',
        elecKw: String(m.elecKw),
        rf: String(m.rf),
        name: `${m.brand} ${m.model}`
      });

      return `
        <article class="motor-card">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div class="motor-head">
              <div>
                <div class="motor-meta-row">
                  <span class="motor-country">${marketLabels[m.market] || m.market.toUpperCase()}</span>
                  <span>${m.brand}</span>
                </div>
                <h2 class="motor-name">${m.model}</h2>
                <div class="motor-eng">${m.engine}</div>
              </div>
              <span class="kw-badge ${badgeCls} tabular">${m.totalKw} кВт</span>
            </div>

            <div class="motor-specs tabular">
              <span class="motor-spec-chip">${m.cc > 0 ? m.cc + ' см³' : 'Электро (EV)'}</span>
              <span class="motor-spec-chip">ДВС: <strong>${m.kw} кВт</strong> (${m.hp} л.с.)</span>
              ${m.elecKw > 0 ? `<span class="motor-spec-chip" style="background:rgba(168,100,17,0.12);color:var(--caution-light)">+ Электро 30-мин: ${m.elecKw} кВт</span>` : ''}
              <span class="motor-spec-chip">Порог: ${m.limit} кВт</span>
            </div>

            <p class="motor-note">${m.notes}</p>
            <p class="motor-tip"><strong>Что проверить в инвойсе:</strong> ${m.tip}</p>
          </div>

          <div class="motor-foot">
            ${footLabel}
            <a href="index.html?${params.toString()}" class="motor-cta">Посчитать авто →</a>
          </div>
        </article>
      `;
    }).join('');
  }

  document.getElementById('motorSearch').addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });

  document.getElementById('marketPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.m-pill');
    if (!btn) return;
    activeMarket = btn.dataset.market;
    document.querySelectorAll('#marketPills .m-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  document.getElementById('statusPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.m-pill');
    if (!btn) return;
    activeStatus = btn.dataset.status;
    document.querySelectorAll('#statusPills .m-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });

  render();
})();
