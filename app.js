// Таможня.Расчёт 2026 — Editorial Automotive Web Experience
// Бизнес-логика расчётов сохранена 1:1 (пошлина ЕТС, утильсбор строго по кВт: 117,68 / 58,84 кВт,
// параллельные гибриды, спред перевода, курсы ЦБ РФ, сравнение с РФ, каталог 18 проходных авто).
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
    cn: { name: 'Китай', cur: 'CNY', delivery: 220000, broker: 115000, commission: 70000 },
    kr: { name: 'Корея', cur: 'KRW', delivery: 240000, broker: 115000, commission: 80000 },
    jp: { name: 'Япония', cur: 'JPY', delivery: 210000, broker: 105000, commission: 60000 },
    eu: { name: 'Европа', cur: 'EUR', delivery: 320000, broker: 130000, commission: 90000 }
  };

  const FUEL_LABELS = {
    ice: 'ДВС',
    parallel: 'Парал. гибрид',
    series: 'Посл. гибрид',
    ev: 'Электро'
  };

  const AGE_LABELS = {
    new: 'До 3 лет',
    mid: '3–5 лет',
    old: '5+ лет'
  };

  const CAR_PRESETS = [
    {
      id: 'cx5',
      name: 'Mazda CX-5 2.0',
      shortName: 'MAZDA CX-5',
      country: 'cn',
      price: 118000,
      cur: 'CNY',
      age: 'mid',
      fuel: 'ice',
      cc: 1998,
      power: 155,
      unit: 'hp',
      elecKw: 0,
      rfPrice: 3150000,
      tag: 'Льгота 5 200 ₽',
      comm: false,
      accent: '#B8322A',
      img1600: 'assets/studio/cx5-s1-studio.webp',
      img900: 'assets/studio/cx5-s1-studio.webp',
      alt: 'Красная Mazda CX-5 2.0 на чёрном студийном фоне'
    },
    {
      id: 'seltos',
      name: 'Kia Seltos 2.0',
      shortName: 'KIA SELTOS',
      country: 'kr',
      price: 18500000,
      cur: 'KRW',
      age: 'mid',
      fuel: 'ice',
      cc: 1999,
      power: 149,
      unit: 'hp',
      elecKw: 0,
      rfPrice: 2850000,
      tag: 'Льгота 5 200 ₽',
      comm: false,
      accent: '#C87941',
      img1600: 'assets/studio/seltos-s1-studio.webp',
      img900: 'assets/studio/seltos-s1-studio.webp',
      alt: 'Тёмно-синяя Kia Seltos 2.0 на чёрном студийном фоне'
    },
    {
      id: 'rav4',
      name: 'Toyota RAV4 2.0',
      shortName: 'TOYOTA RAV4',
      country: 'cn',
      price: 138000,
      cur: 'CNY',
      age: 'mid',
      fuel: 'ice',
      cc: 1987,
      power: 171,
      unit: 'hp',
      elecKw: 0,
      rfPrice: 3650000,
      tag: '171 л.с. · ком. утиль',
      comm: true,
      accent: '#5E8FA3',
      img1600: 'assets/cars/rav4-1600.webp',
      img900: 'assets/cars/rav4-900.webp',
      alt: 'Графитовая Toyota RAV4 2.0'
    },
    {
      id: 'zeekr',
      name: 'Zeekr 001 EV',
      shortName: 'ZEEKR 001',
      country: 'cn',
      price: 225000,
      cur: 'CNY',
      age: 'new',
      fuel: 'ev',
      cc: 0,
      power: 272,
      unit: 'hp',
      elecKw: 0,
      rfPrice: 6100000,
      tag: 'Электро · НДС 20%',
      comm: true,
      accent: '#B5BBC4',
      img1600: 'assets/studio/zeekr-s1-studio.webp',
      img900: 'assets/studio/zeekr-s1-studio.webp',
      alt: 'Белый Zeekr 001 EV на тёмном фоне'
    },
    {
      id: 'vag15',
      name: 'VW 1.5 TSI (118 кВт)',
      shortName: 'VW 1.5 TSI',
      country: 'cn',
      price: 128000,
      cur: 'CNY',
      age: 'new',
      fuel: 'ice',
      cc: 1498,
      power: 118,
      unit: 'kw',
      elecKw: 0,
      rfPrice: 3250000,
      tag: 'Ловушка >117,68 кВт',
      comm: true,
      accent: '#B66A2D',
      img1600: 'assets/cars/vag15-1600.webp',
      img900: 'assets/cars/vag15-900.webp',
      alt: 'Серебристый хэтчбек VW 1.5 TSI под бетонной эстакадой в сумерках'
    },
    {
      id: 'camry_hyb',
      name: 'Toyota Camry Hybrid',
      shortName: 'CAMRY HYBRID',
      country: 'cn',
      price: 145000,
      cur: 'CNY',
      age: 'mid',
      fuel: 'parallel',
      cc: 1987,
      power: 152,
      unit: 'hp',
      elecKw: 38,
      rfPrice: 3900000,
      tag: 'ДВС+Электро >117 кВт',
      comm: true,
      accent: '#6F8B78',
      img1600: 'assets/cars/camry_hyb-1600.webp',
      img900: 'assets/cars/camry_hyb-900.webp',
      alt: 'Изумрудно-графитовая Toyota Camry Hybrid у современного японского павильона'
    }
  ];

  // 3 flagship cars × 3 slides each = 9 horizontal-glide slides on vertical scroll
  const CINEMA_STORY = [
    // CAR 0: Mazda CX-5 2.0 (CN)
    {
      carIdx: 0, subIdx: 0, presetId: 'cx5',
      img: 'assets/studio/cx5-s1-studio.webp',
      alt: 'Mazda CX-5 2.0 — экстерьер и оптика',
      tag: 'КИТАЙ · СЛАЙД 1 ИЗ 3 · ЭКСТЕРЬЕР',
      heading: 'Kodo-дизайн и матричная LED-оптика',
      note: 'Проходной атмосферный 2.0 мощностью 114,0 кВт — укладывается в порог ФТС 117,68 кВт с запасом.',
      features: [
        'Адаптивные матричные LED-фары с омывателем',
        'Фирменная окраска Soul Red Crystal и 19" диски',
        'Дорожный просвет 200 мм и шумоизоляция двойными стёклами',
        'Льготный утилизационный сбор 5 200 ₽ вместо 1,49 млн ₽'
      ]
    },
    {
      carIdx: 0, subIdx: 1, presetId: 'cx5',
      img: 'assets/studio/cx5-s2-cockpit.webp',
      alt: 'Mazda CX-5 2.0 — открываем двери: салон и кокпит',
      tag: 'КИТАЙ · СЛАЙД 2 ИЗ 3 · САЛОН',
      heading: 'Открываем двери: салон и эргономика водителя',
      note: 'Водительский кокпит собран вокруг классических тактильных регуляторов и натуральной кожи Nappa.',
      features: [
        'Кожа Nappa с прострочкой, электропривод и память кресел',
        'Проекционный дисплей HUD прямо на лобовое стекло',
        'Аудиосистема Bose (10 динамиков) и бесключевой доступ',
        'Подогрев передних и задних сидений, руля и зоны дворников'
      ]
    },
    {
      carIdx: 0, subIdx: 2, presetId: 'cx5',
      img: 'assets/studio/cx5-s3-road.webp',
      alt: 'Mazda CX-5 2.0 — двигатель и ассистенты на трассе',
      tag: 'КИТАЙ · СЛАЙД 3 ИЗ 3 · ТЕХНОЛОГИИ',
      heading: 'Атмосферник SkyActiv-G 2.0 и классический 6-АКПП',
      note: 'Ресурсная связка без турбины и робота — предсказуемое обслуживание и высокая ликвидность в РФ.',
      features: [
        'Двигатель 1 998 см³ (155 л.с. / 114,0 кВт) и 6-ступенчатый автомат',
        'Адаптивный круиз-контроль MRCC и удержание в полосе',
        'Контроль слепых зон BSM и камеры кругового обзора 360°',
        'Перенесите модель в калькулятор одним нажатием справа'
      ]
    },
    // CAR 1: Kia Seltos 2.0 (KR)
    {
      carIdx: 1, subIdx: 0, presetId: 'seltos',
      img: 'assets/studio/seltos-s1-studio.webp',
      alt: 'Kia Seltos 2.0 — экстерьер и LED Star-Map',
      tag: 'КОРЕЯ · СЛАЙД 1 ИЗ 3 · ЭКСТЕРЬЕР',
      heading: 'Светодиодная подпись Star-Map и корейская сборка',
      note: '109,6 кВт (149 л.с.) на внутреннем рынке Кореи — 8 кВт чистого запаса до лимита ФТС.',
      features: [
        'Обновлённая светодиодная оптика Star-Map и решётка Tiger Nose',
        'Двухцветные 18" литые диски и заводская тонировка',
        'Чистая история страховых выплат и техосмотров в Корее',
        'Льготный утильсбор 5 200 ₽ при ввозе для личного пользования'
      ]
    },
    {
      carIdx: 1, subIdx: 1, presetId: 'seltos',
      img: 'assets/studio/seltos-s2-interior.webp',
      alt: 'Kia Seltos 2.0 — открываем двери: салон и мультимедиа',
      tag: 'КОРЕЯ · СЛАЙД 2 ИЗ 3 · САЛОН',
      heading: 'Открываем двери: салон и зимний комфорт',
      note: 'Корейские версии Seltos богаче дилерских комплектаций РФ за счёт вентиляции кресел и ассистентов.',
      features: [
        'Вентиляция и подогрев передних кресел, подогрев руля',
        'Широкоформатная мультимедиа с CarPlay / Android Auto',
        'Камеры 360°, автопарковка и дистанционный запуск с ключа',
        'Просторный второй ряд с регулировкой наклона спинки'
      ]
    },
    {
      carIdx: 1, subIdx: 2, presetId: 'seltos',
      img: 'assets/studio/seltos-s3-road.webp',
      alt: 'Kia Seltos 2.0 — мотор 2.0 G4NH и Drive Wise',
      tag: 'КОРЕЯ · СЛАЙД 3 ИЗ 3 · ТЕХНОЛОГИИ',
      heading: 'Проверенный 2.0 G4NH и пакет Drive Wise',
      note: 'Один из самых выгодных проходных кроссоверов 3–5 лет по соотношению цены и оснащения.',
      features: [
        'Атмосферный 1 999 см³ (149 л.с. / 109,6 кВт) + плавный IVT',
        'Ассистент предотвращения столкновений FCA и контроль полосы',
        'Электропривод крышки багажника и беспроводная зарядка',
        'Бюджет под ключ ниже аналогов на рынке РФ'
      ]
    },
    // CAR 2: Zeekr 001 EV (CN)
    {
      carIdx: 2, subIdx: 0, presetId: 'zeekr',
      img: 'assets/studio/zeekr-s1-studio.webp',
      alt: 'Zeekr 001 EV — экстерьер Shooting Brake',
      tag: 'КИТАЙ · СЛАЙД 1 ИЗ 3 · ЭКСТЕРЬЕР',
      heading: 'Электрический Shooting Brake на платформе SEA',
      note: 'Показательный пример расчёта электромобиля: пошлина 15%, акциз, НДС 20% и коммерческий утиль.',
      features: [
        'Безрамочные двери с электроприводом и автодоводчиками',
        'Пневмоподвеска с изменением клиренса 117–200 мм',
        'Запас хода до 741 км (CLTC) и быстрая зарядка 800V',
        'Коэффициент аэродинамики Cd 0.23 и 21" кованые колёса'
      ]
    },
    {
      carIdx: 2, subIdx: 1, presetId: 'zeekr',
      img: 'assets/studio/zeekr-s2-interior.webp',
      alt: 'Zeekr 001 EV — открываем безрамочные двери: кокпит',
      tag: 'КИТАЙ · СЛАЙД 2 ИЗ 3 · САЛОН',
      heading: 'Открываем безрамочные двери: цифровой кокпит',
      note: 'Минималистичная архитектура салона с парящим OLED-дисплеем и отделкой Nappa + Alcantara.',
      features: [
        'Парящий 15,4" OLED-экран и проекция дополненной реальности AR-HUD',
        'Сиденья с вентиляцией, массажем и электрорегулировкой поддержки',
        'Панорамная электрохромная крыша с 10 зонами затемнения',
        'Премиальная акустика Yamaha и трёхзонный климат-контроль'
      ]
    },
    {
      carIdx: 2, subIdx: 2, presetId: 'zeekr',
      img: 'assets/studio/zeekr-s3-rear.webp',
      alt: 'Zeekr 001 EV — задняя оптика и расчёт электромобиля',
      tag: 'КИТАЙ · СЛАЙД 3 ИЗ 3 · ТЕХНОЛОГИИ',
      heading: 'Динамика, багажник 2 144 л и полная таможня EV',
      note: 'При мощности 200,1 кВт (выше порога 58,84 кВт для EV) калькулятор автоматически считает полную ставку.',
      features: [
        'Сквозной LED-монофонарь и кузов лифтбек объёмом до 2 144 л',
        'Комплекс автопилота NZP с лидаром и круговыми камерами',
        'Точный расчёт: пошлина 15% + акциз по л.с. + НДС 20%',
        'Нажмите «В калькулятор», чтобы сравнить со стоимостью в РФ'
      ]
    }
  ];

  const BODY_LABELS = {
    suv: 'Кроссовер',
    sedan: 'Седан',
    hatch: 'Хэтч / Универсал',
    minivan: 'Минивэн',
    fun: 'Драйв / 4×4'
  };

  // 50 отобранных реальных автомобилей: 46 строго проходных до 117,68 кВт (льготный утиль 5 200 ₽) + 4 показательных выше порога
  const CATALOG_50 = [
    // Корея (KR) — 12 проходных моделей
    { slug: 'kia-seltos', name: 'Kia Seltos 2.0 (G4NH)', country: 'kr', body: 'suv', age: 'mid', fuel: 'ice', cc: 1999, kw: 109.6, hp: 149, price: 18500000, cur: 'KRW', rf: 2850000, note: 'Надёжный атмосферник и автомат — один из самых ликвидных вариантов из Кореи.' },
    { slug: 'hyundai-elantra', name: 'Hyundai Avante / Elantra 1.6', country: 'kr', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1598, kw: 90.5, hp: 123, price: 15800000, cur: 'KRW', rf: 2350000, note: 'Малый объём 1.6 л и большой запас до порога кВт — экономичная растаможка.' },
    { slug: 'kia-k3', name: 'Kia K3 1.6 (Smartstream)', country: 'kr', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1598, kw: 90.5, hp: 123, price: 14500000, cur: 'KRW', rf: 2200000, note: 'Современный корейский C-класс по цене подержанного B-сегмента в РФ.' },
    { slug: 'hyundai-kona', name: 'Hyundai Kona 2.0', country: 'kr', body: 'suv', age: 'mid', fuel: 'ice', cc: 1999, kw: 109.6, hp: 149, price: 17900000, cur: 'KRW', rf: 2750000, note: 'Компактный городской кроссовер с ярким дизайном и богатыми комплектациями.' },
    { slug: 'kia-soul', name: 'Kia Soul 1.6 (G4FG)', country: 'kr', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1591, kw: 90.5, hp: 123, price: 14900000, cur: 'KRW', rf: 2250000, note: 'Просторный салон при компактной длине и классический 6-ступенчатый автомат.' },
    { slug: 'hyundai-sonata', name: 'Hyundai Sonata DN8 2.0 (G4NM)', country: 'kr', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1999, kw: 117.6, hp: 160, price: 19800000, cur: 'KRW', rf: 3050000, note: 'Бизнес-седан ровно по верхней границе льготы — проверяйте 117,6 кВт в инвойсе.' },
    { slug: 'kia-k5', name: 'Kia K5 DL3 2.0 (CVVL)', country: 'kr', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1999, kw: 117.6, hp: 160, price: 20500000, cur: 'KRW', rf: 3150000, note: 'Популярный фастбэк-седан с версией 160 л.с. ровно на границе 117,68 кВт.' },
    { slug: 'hyundai-tucson', name: 'Hyundai Tucson NX4 2.0 (атмо)', country: 'kr', body: 'suv', age: 'mid', fuel: 'ice', cc: 1999, kw: 114.7, hp: 156, price: 22400000, cur: 'KRW', rf: 3450000, note: 'Полноразмерный семейный кроссовер на классическом 2.0 атмо под льготу.' },
    { slug: 'kia-sportage', name: 'Kia Sportage NQ5 2.0 (атмо)', country: 'kr', body: 'suv', age: 'mid', fuel: 'ice', cc: 1999, kw: 114.7, hp: 156, price: 23100000, cur: 'KRW', rf: 3550000, note: 'Актуальное поколение NQ5 с корейским 2.0 мотором без коммерческого утиля.' },
    { slug: 'hyundai-venue', name: 'Hyundai Venue 1.6', country: 'kr', body: 'suv', age: 'mid', fuel: 'ice', cc: 1598, kw: 90.5, hp: 123, price: 14200000, cur: 'KRW', rf: 2150000, note: 'Высокая посадка, простой мотор 1.6 и минимальная стоимость владения.' },
    { slug: 'kia-morning', name: 'Kia Morning / Picanto 1.0', country: 'kr', body: 'hatch', age: 'mid', fuel: 'ice', cc: 998, kw: 55.9, hp: 76, price: 10800000, cur: 'KRW', rf: 1520000, note: 'Минимальная ставка пошлины 1,5 €/см³ благодаря объёму до 1 000 см³.' },
    { slug: 'hyundai-casper', name: 'Hyundai Casper 1.0 Turbo', country: 'kr', body: 'fun', age: 'mid', fuel: 'ice', cc: 998, kw: 73.5, hp: 100, price: 13600000, cur: 'KRW', rf: 1850000, note: 'Харизматичный мини-кроссовер с турбо 1.0 и минимальной пошлиной 1,5 €/см³.' },

    // Китай (CN) — 12 проходных моделей
    { slug: 'mazda-cx5', name: 'Mazda CX-5 2.0 (SkyActiv CN)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1998, kw: 114.0, hp: 155, price: 118000, cur: 'CNY', rf: 3150000, note: 'Японская инженерия, чистые 114 кВт и отличная управляемость.' },
    { slug: 'mazda-3', name: 'Mazda 3 Axela 2.0 (CN)', country: 'cn', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1998, kw: 116.0, hp: 158, price: 89000, cur: 'CNY', rf: 2550000, note: 'Один из самых красивых седанов C-класса с атмосферным 2.0 и АКПП.' },
    { slug: 'mazda-cx30', name: 'Mazda CX-30 2.0 (CN)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1998, kw: 116.0, hp: 158, price: 94000, cur: 'CNY', rf: 2680000, note: 'Компактный кроссовер с премиальным интерьером и 116 кВт под льготу.' },
    { slug: 'toyota-corolla', name: 'Toyota Corolla 1.5 (CN)', country: 'cn', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1490, kw: 89.0, hp: 121, price: 78000, cur: 'CNY', rf: 2250000, note: 'Пошлина 1,7 €/см³ за счёт объёма до 1,5 л и проверенная надёжность Toyota.' },
    { slug: 'skoda-karoq', name: 'Skoda Karoq 1.4 TSI (110 кВт)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 96000, cur: 'CNY', rf: 2650000, note: 'Мотор EA211 1.4 TSI (110 кВт) идеально проходит и по объёму, и по мощности.' },
    { slug: 'audi-a3l', name: 'Audi A3L 35 TFSI (1.4T 110 кВт)', country: 'cn', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 132000, cur: 'CNY', rf: 3150000, note: 'Удлинённый седан Audi из Китая: пошлина 1,7 €/см³ и утиль 5 200 ₽.' },
    { slug: 'audi-q2l', name: 'Audi Q2L 35 TFSI (1.4T 110 кВт)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 124000, cur: 'CNY', rf: 2980000, note: 'Компактный премиальный кроссовер с низким таможенным сбором.' },
    { slug: 'audi-q3', name: 'Audi Q3 35 TFSI (1.4T 110 кВт)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 146000, cur: 'CNY', rf: 3450000, note: 'Полноценный кроссовер Audi в бюджете массовых моделей РФ.' },
    { slug: 'vw-troc', name: 'VW T-Roc / Tharu 1.4 TSI', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1395, kw: 110.0, hp: 150, price: 104000, cur: 'CNY', rf: 2780000, note: 'Европейская платформа MQB и проверенная связка 1.4 TSI + DSG.' },
    { slug: 'vw-lavida', name: 'VW Bora / Lavida 1.5 (атмо)', country: 'cn', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1498, kw: 83.0, hp: 113, price: 74000, cur: 'CNY', rf: 2150000, note: 'Простой атмосферник 1.5 + классический автомат Aisin.' },
    { slug: 'geely-coolray', name: 'Geely Coolray / Binyue 1.5 (атмо)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1499, kw: 93.0, hp: 126, price: 68000, cur: 'CNY', rf: 2050000, note: 'Один из самых бюджетных современных кроссоверов под ключ.' },
    { slug: 'honda-civic', name: 'Honda Civic 180 Turbo (95 кВт)', country: 'cn', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1498, kw: 95.0, hp: 129, price: 98000, cur: 'CNY', rf: 2650000, note: 'Версия 180 Turbo (95 кВт) проходит по льготе в отличие от 240 Turbo.' },

    // Япония (JP) — 14 проходных моделей (включая родстер, рамный 4×4, хот-хэтч и минивэны)
    { slug: 'mazda-mx5', name: 'Mazda MX-5 Roadster 1.5 (ND)', country: 'jp', body: 'fun', age: 'mid', fuel: 'ice', cc: 1496, kw: 97.0, hp: 132, price: 2250000, cur: 'JPY', rf: 2850000, note: 'Настоящий заднеприводный родстер с пошлиной 1,7 €/см³ и утилем 5 200 ₽.' },
    { slug: 'suzuki-jimny', name: 'Suzuki Jimny Sierra 1.5 AWD (JB74)', country: 'jp', body: 'fun', age: 'mid', fuel: 'ice', cc: 1462, kw: 75.0, hp: 102, price: 2150000, cur: 'JPY', rf: 2750000, note: 'Культовый рамный внедорожник с понижайкой и минимальной пошлиной 1.5 л.' },
    { slug: 'suzuki-swift-sport', name: 'Suzuki Swift Sport 1.4 Turbo (ZC33S)', country: 'jp', body: 'fun', age: 'mid', fuel: 'ice', cc: 1373, kw: 103.0, hp: 140, price: 1750000, cur: 'JPY', rf: 2350000, note: 'Вес меньше тонны и 140 турбосил — лучший бюджетный хот-хэтч под льготу.' },
    { slug: 'honda-stepwgn', name: 'Honda Stepwgn 1.5 Turbo (RP/RP6)', country: 'jp', body: 'minivan', age: 'mid', fuel: 'ice', cc: 1496, kw: 110.3, hp: 150, price: 2450000, cur: 'JPY', rf: 2950000, note: 'Эталонный семейный минивэн с дверью Waku-Waku и турбомотором 1.5.' },
    { slug: 'honda-freed', name: 'Honda Freed 1.5 (L15B)', country: 'jp', body: 'minivan', age: 'mid', fuel: 'ice', cc: 1496, kw: 95.0, hp: 129, price: 1650000, cur: 'JPY', rf: 2150000, note: 'Компактвэн на 6–7 мест с ровным полом и сдвижными дверями.' },
    { slug: 'honda-vezel', name: 'Honda Vezel 1.5 (RU1 / RV3)', country: 'jp', body: 'suv', age: 'mid', fuel: 'ice', cc: 1496, kw: 87.0, hp: 118, price: 1950000, cur: 'JPY', rf: 2450000, note: 'Японский бестселлер с трансформируемым салоном Magic Seats.' },
    { slug: 'honda-fit', name: 'Honda Fit 1.5 (GR1)', country: 'jp', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1496, kw: 87.0, hp: 118, price: 1250000, cur: 'JPY', rf: 1750000, note: 'Свежее поколение GR1: минимальный расход и просторнее многих кроссоверов.' },
    { slug: 'toyota-yaris-cross', name: 'Toyota Yaris Cross 1.5', country: 'jp', body: 'suv', age: 'mid', fuel: 'ice', cc: 1490, kw: 88.0, hp: 120, price: 1850000, cur: 'JPY', rf: 2350000, note: 'Компактный городской кроссовер Toyota на новой платформе TNGA-B.' },
    { slug: 'subaru-impreza', name: 'Subaru Impreza 1.6 AWD', country: 'jp', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1599, kw: 85.0, hp: 115, price: 1420000, cur: 'JPY', rf: 1980000, note: 'Симметричный полный привод и комплекс безопасности EyeSight.' },
    { slug: 'toyota-chr', name: 'Toyota C-HR 1.2 Turbo AWD', country: 'jp', body: 'suv', age: 'mid', fuel: 'ice', cc: 1197, kw: 85.0, hp: 116, price: 1680000, cur: 'JPY', rf: 2250000, note: 'Яркий купе-кроссовер с полным приводом и пошлиной до 1,5 л.' },
    { slug: 'toyota-corolla-touring', name: 'Toyota Corolla Touring 1.8 (атмо)', country: 'jp', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1797, kw: 103.0, hp: 140, price: 1720000, cur: 'JPY', rf: 2350000, note: 'Практичный универсал с низким центром тяжести и большим багажником.' },
    { slug: 'toyota-sienta', name: 'Toyota Sienta 1.5', country: 'jp', body: 'minivan', age: 'mid', fuel: 'ice', cc: 1490, kw: 88.0, hp: 120, price: 1580000, cur: 'JPY', rf: 2050000, note: 'Уютный городской 7-местный компактвэн с электроприводом дверей.' },
    { slug: 'toyota-voxy', name: 'Toyota Voxy / Noah 2.0 (3ZR)', country: 'jp', body: 'minivan', age: 'mid', fuel: 'ice', cc: 1986, kw: 112.0, hp: 152, price: 2650000, cur: 'JPY', rf: 3350000, note: 'Полноразмерный японский минивэн с надёжным 2.0 мотором до 117 кВт.' },
    { slug: 'mitsubishi-delica-mini', name: 'Mitsubishi Delica Mini 0.66T AWD', country: 'jp', body: 'minivan', age: 'mid', fuel: 'ice', cc: 658, kw: 47.0, hp: 64, price: 1380000, cur: 'JPY', rf: 1720000, note: 'Кей-кар с брутальным образом Delica, полным приводом и пошлиной 1,5 €/см³.' },

    // Европа (EU) — 8 премиальных и драйверских проходных моделей ≤ 117,68 кВт
    { slug: 'bmw-118i', name: 'BMW 118i (F40, 1.5T 103 кВт)', country: 'eu', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1499, kw: 103.0, hp: 140, price: 19800, cur: 'EUR', rf: 3450000, note: 'Настоящий европейский BMW с объёмом 1 499 см³ (1,7 €/см³) и льготным утилем.' },
    { slug: 'bmw-x1', name: 'BMW X1 sDrive18i (1.5T 100 кВт)', country: 'eu', body: 'suv', age: 'mid', fuel: 'ice', cc: 1499, kw: 100.0, hp: 136, price: 22500, cur: 'EUR', rf: 3850000, note: 'Премиальный компактный кроссовер BMW с пошлиной 1,7 €/см³.' },
    { slug: 'mercedes-a180', name: 'Mercedes-Benz A 180 (W177, 100 кВт)', country: 'eu', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1332, kw: 100.0, hp: 136, price: 20900, cur: 'EUR', rf: 3650000, note: 'Цифровой кокпит MBUX, 1,33 турбо и чистая льгота по утильсбору.' },
    { slug: 'mercedes-cla180', name: 'Mercedes-Benz CLA 180 (C118, 100 кВт)', country: 'eu', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1332, kw: 100.0, hp: 136, price: 23800, cur: 'EUR', rf: 4100000, note: 'Безрамочный купе-седан с минимальной пошлиной 1,7 €/см³ и утилем 5 200 ₽.' },
    { slug: 'mini-cooper', name: 'MINI Cooper 1.5 Turbo (F56, 100 кВт)', country: 'eu', body: 'fun', age: 'mid', fuel: 'ice', cc: 1499, kw: 100.0, hp: 136, price: 18400, cur: 'EUR', rf: 3200000, note: 'Картинговая рулёжка, мотор BMW B38 1.5T и проходные 100 кВт.' },
    { slug: 'volvo-xc40', name: 'Volvo XC40 T3 (1.5T 115 кВт)', country: 'eu', body: 'suv', age: 'mid', fuel: 'ice', cc: 1477, kw: 115.0, hp: 156, price: 23200, cur: 'EUR', rf: 3950000, note: 'Шведский дизайн и безопасность: 1 477 см³ и 115 кВт строго в лимите.' },
    { slug: 'vw-golf8', name: 'VW Golf 8 1.5 TSI (110 кВт EU)', country: 'eu', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1498, kw: 110.0, hp: 150, price: 18900, cur: 'EUR', rf: 3350000, note: 'Европейская прошивка 110 кВт — в отличие от китайской 118 кВт проходит по льготе.' },
    { slug: 'skoda-octavia', name: 'Skoda Octavia A8 1.5 TSI (110 кВт)', country: 'eu', body: 'hatch', age: 'mid', fuel: 'ice', cc: 1498, kw: 110.0, hp: 150, price: 18500, cur: 'EUR', rf: 3250000, note: 'Огромный лифтбек с пошлиной 1,7 €/см³ и 110 кВт без коммерческого утиля.' },

    // 4 показательных модели выше порога 117,68 кВт / 58,84 кВт (для наглядного сравнения!)
    { slug: 'vw-15tsi-cn', name: 'VW 1.5 TSI (CN, 118 кВт — ловушка)', country: 'cn', body: 'hatch', age: 'new', fuel: 'ice', cc: 1498, kw: 118.0, hp: 160.4, price: 128000, cur: 'CNY', rf: 3250000, note: 'Превышает порог на 0,32 кВт — вместо 3 400 ₽ начисляется коммерческий утиль 900 000 ₽.' },
    { slug: 'toyota-rav4', name: 'Toyota RAV4 2.0 (CN, 171 л.с.)', country: 'cn', body: 'suv', age: 'mid', fuel: 'ice', cc: 1987, kw: 125.8, hp: 171, price: 138000, cur: 'CNY', rf: 3650000, note: 'Пример кроссовера выше лимита: коммерческий утильсбор добавляет ~1,49 млн ₽.' },
    { slug: 'bmw-320i', name: 'BMW 320i (G20, 2.0T 135 кВт)', country: 'eu', body: 'sedan', age: 'mid', fuel: 'ice', cc: 1998, kw: 135.0, hp: 184, price: 27500, cur: 'EUR', rf: 5400000, note: 'Заднеприводная «тройка» выше порога 117,68 кВт — сравните бюджет с 118i и CLA 180.' },
    { slug: 'zeekr-001', name: 'Zeekr 001 EV (272 л.с.)', country: 'cn', body: 'fun', age: 'new', fuel: 'ev', cc: 0, kw: 200.1, hp: 272, price: 225000, cur: 'CNY', rf: 6100000, note: 'Электромобиль свыше 58,84 кВт: пошлина 15% + акциз + НДС 20% + коммерческий утиль.' }
  ];

  const OPTION_LABELS = {
    vent_seats: 'Вентиляция сидений',
    cam360: 'Камера 360°',
    panoramic: 'Панорама / люк',
    acc: 'Адаптивный круиз',
    heated_wheel: 'Подогрев руля',
    hud: 'Проекция HUD',
    tailgate: 'Электробагажник',
    leather: 'Кожа',
    seats7: '7 мест'
  };

  // Заводские характеристики (привод, КПП) и доступные опции комплектаций для поиска по всем странам
  const CATALOG_SPECS = {
    'kia-seltos': { drive: 'AWD', trans: 'CVT', opts: ['vent_seats', 'cam360', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'hyundai-elantra': { drive: 'FWD', trans: 'CVT', opts: ['vent_seats', 'acc', 'heated_wheel', 'leather'] },
    'kia-k3': { drive: 'FWD', trans: 'CVT', opts: ['vent_seats', 'acc', 'heated_wheel', 'leather'] },
    'hyundai-kona': { drive: 'AWD', trans: 'AT', opts: ['vent_seats', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'kia-soul': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'heated_wheel', 'hud', 'leather'] },
    'hyundai-sonata': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'kia-k5': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'hyundai-tucson': { drive: 'AWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'tailgate', 'leather'] },
    'kia-sportage': { drive: 'AWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'tailgate', 'leather'] },
    'hyundai-venue': { drive: 'FWD', trans: 'CVT', opts: ['heated_wheel', 'leather'] },
    'kia-morning': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'heated_wheel', 'leather'] },
    'hyundai-casper': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'acc', 'heated_wheel', 'leather'] },

    'mazda-cx5': { drive: 'AWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'hud', 'tailgate', 'leather'] },
    'mazda-3': { drive: 'FWD', trans: 'AT', opts: ['cam360', 'acc', 'hud', 'leather'] },
    'mazda-cx30': { drive: 'FWD', trans: 'AT', opts: ['cam360', 'acc', 'hud', 'tailgate', 'leather'] },
    'toyota-corolla': { drive: 'FWD', trans: 'CVT', opts: ['acc', 'leather'] },
    'skoda-karoq': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'leather'] },
    'audi-a3l': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'leather'] },
    'audi-q2l': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'tailgate', 'leather'] },
    'audi-q3': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'cam360', 'acc', 'tailgate', 'leather'] },
    'vw-troc': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'tailgate', 'leather'] },
    'vw-lavida': { drive: 'FWD', trans: 'AT', opts: ['panoramic', 'leather'] },
    'geely-coolray': { drive: 'FWD', trans: 'CVT', opts: ['cam360', 'panoramic', 'leather'] },
    'honda-civic': { drive: 'FWD', trans: 'CVT', opts: ['panoramic', 'acc', 'leather'] },

    'mazda-mx5': { drive: 'RWD', trans: 'MT', opts: ['leather'] },
    'suzuki-jimny': { drive: 'AWD', trans: 'AT', opts: ['acc'] },
    'suzuki-swift-sport': { drive: 'FWD', trans: 'MT', opts: ['acc'] },
    'honda-stepwgn': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'cam360', 'seats7'] },
    'honda-freed': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'seats7'] },
    'honda-vezel': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'heated_wheel', 'tailgate'] },
    'honda-fit': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'heated_wheel'] },
    'toyota-yaris-cross': { drive: 'AWD', trans: 'CVT', opts: ['cam360', 'acc', 'hud', 'tailgate'] },
    'subaru-impreza': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'heated_wheel'] },
    'toyota-chr': { drive: 'AWD', trans: 'CVT', opts: ['acc', 'leather'] },
    'toyota-corolla-touring': { drive: 'FWD', trans: 'CVT', opts: ['acc', 'heated_wheel'] },
    'toyota-sienta': { drive: 'AWD', trans: 'CVT', opts: ['cam360', 'acc', 'seats7'] },
    'toyota-voxy': { drive: 'AWD', trans: 'CVT', opts: ['cam360', 'acc', 'tailgate', 'seats7'] },
    'mitsubishi-delica-mini': { drive: 'AWD', trans: 'CVT', opts: ['cam360', 'acc', 'heated_wheel'] },

    'bmw-118i': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'bmw-x1': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'heated_wheel', 'hud', 'tailgate', 'leather'] },
    'mercedes-a180': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'cam360', 'acc', 'leather'] },
    'mercedes-cla180': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'cam360', 'acc', 'leather'] },
    'mini-cooper': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'hud', 'leather'] },
    'volvo-xc40': { drive: 'FWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'tailgate', 'leather'] },
    'vw-golf8': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'heated_wheel', 'hud'] },
    'skoda-octavia': { drive: 'FWD', trans: 'DCT', opts: ['cam360', 'acc', 'heated_wheel', 'hud', 'tailgate', 'leather'] },

    'vw-15tsi-cn': { drive: 'FWD', trans: 'DCT', opts: ['panoramic', 'acc', 'leather'] },
    'toyota-rav4': { drive: 'AWD', trans: 'CVT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'tailgate', 'leather'] },
    'bmw-320i': { drive: 'RWD', trans: 'AT', opts: ['cam360', 'panoramic', 'acc', 'heated_wheel', 'hud', 'leather'] },
    'zeekr-001': { drive: 'RWD', trans: 'AT', opts: ['vent_seats', 'cam360', 'panoramic', 'acc', 'heated_wheel', 'hud', 'tailgate', 'leather'] }
  };

  // Слой живых лотов: автоматически грузит feed/meta.json + feed/page-1.json..N.json (генерируется воркером на Mac/Raspberry Pi)
  let liveExternalItems = [];
  let liveFeedMeta = null;
  let liveFeedNextPage = 1;
  let liveApiExhausted = false;
  let liveApiLoading = false;
  let catalogObserver = null;

  const BODY_FALLBACK_IMG = {
    suv: 'assets/catalog/mazda-cx5.webp',
    sedan: 'assets/catalog/mazda-3.webp',
    hatch: 'assets/catalog/vw-golf8.webp',
    minivan: 'assets/catalog/honda-stepwgn.webp',
    fun: 'assets/catalog/mazda-mx5.webp'
  };

  let favSlugs = new Set();
  let compareSlugs = [];
  try {
    favSlugs = new Set(JSON.parse(localStorage.getItem('tamozhnya_favs') || '[]'));
    compareSlugs = JSON.parse(localStorage.getItem('tamozhnya_compare') || '[]').slice(0, 4);
  } catch (e) {}

  function persistFavsAndCompare() {
    try {
      localStorage.setItem('tamozhnya_favs', JSON.stringify(Array.from(favSlugs)));
      localStorage.setItem('tamozhnya_compare', JSON.stringify(compareSlugs));
    } catch (e) {}
  }

  const state = {
    activeView: 'main',
    country: 'cn',
    age: 'mid',
    fuel: 'ice',
    purpose: 'personal',
    activePresetId: 'cx5',
    heroCarIndex: 0,
    activePhotoSlot: 'A',
    catFilter: 'all',
    catBody: 'all',
    catOnlyPref: false,
    catFavOnly: false,
    catDrive: 'all',
    catTrans: 'all',
    catMinBudget: 0,
    catMaxBudget: 0,
    catMaxMileage: 0,
    catAge: 'all',
    catSource: 'all',
    catFuel: 'all',
    catOptions: new Set(),
    catExtOpen: false,
    catVisibleCount: 12,
    catSort: 'priority',
    catQuery: '',
    advancedOpen: false,
    drawerOpen: false,
    activeCinemaIdx: 0,
    customLabel: null
  };

  let lastCalc = null;
  let lastTotalStr = '';
  let lastDrawerTrigger = null;
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem('customs2026_hist') || '[]');
  } catch (e) {
    history = [];
  }

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Formatting Helpers ---------- */
  function rub(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function rubShortMln(n) {
    const mln = n / 1000000;
    if (mln >= 1) {
      return 'от ' + mln.toFixed(1).replace('.', ',') + ' млн ₽';
    }
    return 'от ' + Math.round(n / 1000) + ' тыс. ₽';
  }

  function rubCompact(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(2).replace('.', ',') + ' млн';
    if (n >= 1000) return Math.round(n / 1000) + ' тыс.';
    return Math.round(n) + ' ₽';
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('visible');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('visible'), 2300);
  }

  /* ==========================================================================
     CORE MATHEMATICAL ENGINE (EXACT UNCHANGED FORMULAS)
     ========================================================================== */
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
        prefAmount,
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

  function computeVehicleEstimate(v) {
    const pr = COUNTRY_PRESETS[v.country] || COUNTRY_PRESETS.cn;
    const baseKw = v.unit === 'kw' ? v.power : v.power * KW_PER_HP;
    const elecKw = v.fuel === 'parallel' ? (v.elecKw || 0) : 0;
    const totalKw = baseKw + elecKw;
    const totalHp = totalKw / KW_PER_HP;
    const cc = v.fuel === 'ev' ? 0 : (v.cc || 1500);

    const priceRub = v.price * (rates[v.cur] || 1);
    const priceEur = priceRub / rates.EUR;
    const clearance = calcClearanceFee(priceRub);
    const duty = calcDuty(priceEur, v.age, v.fuel, cc, totalHp);
    const util = calcUtilization2026(v.age, v.fuel, cc, totalKw, totalHp, v.purpose || 'personal');

    const spreadPct = v.cur !== 'RUB' ? 3 : 0;
    const bankFee = priceRub * (spreadPct / 100);
    const logisticsTotal = bankFee + pr.delivery + pr.broker + pr.commission;
    const total = priceRub + clearance + duty.dutyRub + util.amount + logisticsTotal;

    return {
      priceRub,
      clearance,
      dutyRub: duty.dutyRub,
      dutyNote: duty.note,
      util,
      bankFee,
      logisticsTotal,
      total,
      totalKw,
      totalHp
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

  // Expose pure verification handle without changing any logic
  window.__CUSTOMS_ENGINE__ = {
    rates,
    CAR_PRESETS,
    computeVehicleEstimate,
    estimateRowTotal
  };

  /* ==========================================================================
     PER-DIGIT ODOMETER ANIMATION (ONLY CHANGED DIGITS ANIMATE, TABULAR WIDTH)
     ========================================================================== */
  function renderOdometer(container, nextText) {
    if (nextText === lastTotalStr) return;

    const prevChars = lastTotalStr ? Array.from(lastTotalStr) : [];
    const nextChars = Array.from(nextText);
    const reduce = prefersReducedMotion();
    const isHigher =
      parseInt(nextText.replace(/\D/g, ''), 10) >= parseInt(lastTotalStr.replace(/\D/g, '') || '0', 10);

    // Align from the right so tens/hundreds/thousands keep their digit positions
    const prevOffset = nextChars.length - prevChars.length;
    const frag = document.createDocumentFragment();

    nextChars.forEach((ch, idx) => {
      const slot = document.createElement('span');
      const isDigit = ch >= '0' && ch <= '9';
      slot.className = 'odo-slot ' + (isDigit ? 'is-digit' : ch === ' ' ? 'is-space' : 'is-rub');

      const span = document.createElement('span');
      span.className = 'odo-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      slot.appendChild(span);

      const prevCh = prevChars[idx - prevOffset];
      if (!reduce && prevChars.length && isDigit && prevCh !== ch) {
        const startY = isHigher ? '62%' : '-62%';
        span.animate(
          [
            { transform: `translate3d(0, ${startY}, 0)`, opacity: 0.15 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 }
          ],
          {
            duration: 240,
            easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
          }
        );
      }

      frag.appendChild(slot);
    });

    container.textContent = '';
    container.appendChild(frag);
    lastTotalStr = nextText;
  }

  /* ==========================================================================
     SEGMENTED CONTROL SLIDING INDICATOR
     ========================================================================== */
  function updateSegThumb(containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const buttons = Array.from(wrap.querySelectorAll('.seg-btn'));
    const activeIdx = Math.max(0, buttons.findIndex((b) => b.classList.contains('is-active')));
    const thumb = wrap.querySelector('.seg-thumb');
    if (thumb) {
      thumb.style.transform = `translate3d(${activeIdx * 100}%, 0, 0)`;
    }
  }

  function setSeg(containerId, key, val) {
    state[key] = val;
    document.querySelectorAll(`#${containerId} .seg-btn`).forEach((b) => {
      b.classList.toggle('is-active', b.dataset[key] === val);
    });
    updateSegThumb(containerId);
  }

  /* ==========================================================================
     CBR EXCHANGE RATES
     ========================================================================== */
  async function fetchCbrRates(notify = false) {
    const btn = document.getElementById('refreshRatesBtn');
    if (btn && notify) {
      btn.classList.remove('is-spinning');
      void btn.offsetWidth;
      btn.classList.add('is-spinning');
    }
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
      updateCinemaHud(state.activeCinemaIdx, true);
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
    const dateEl = document.getElementById('calcRateDate');
    if (dateEl) {
      dateEl.textContent = rates.date === 'базовый курс' ? 'ЦБ РФ · базовый' : `ЦБ РФ · ${rates.date}`;
    }
  }

  /* ==========================================================================
     HERO VEHICLE VISUAL SWITCHING (INTERRUPTIBLE DUAL-SLOT CROSSFADE)
     ========================================================================== */
  let textSwapTimer = null;

  function setHeroVisual(preset, customTitle = null, customShort = null) {
    if (!preset) return;
    document.documentElement.style.setProperty('--scene-accent', preset.accent || '#B8322A');

    // Dual-layer crossfade (interruptible CSS transition — zero flicker on rapid clicks)
    const slotA = document.getElementById('heroPhotoA');
    const slotB = document.getElementById('heroPhotoB');
    const incoming = state.activePhotoSlot === 'A' ? slotB : slotA;
    const outgoing = state.activePhotoSlot === 'A' ? slotA : slotB;

    const inImg = incoming.querySelector('img');
    const targetSrc = preset.img1600;
    if (inImg.getAttribute('src') !== targetSrc) {
      inImg.src = targetSrc;
      inImg.srcset = `${preset.img900} 900w, ${preset.img1600} 1344w`;
      inImg.sizes = '100vw';
      inImg.alt = customTitle || preset.alt || preset.name;
    }

    outgoing.classList.remove('is-active');
    outgoing.classList.add('is-leaving');
    incoming.classList.remove('is-leaving');
    // Force reflow only on the incoming layer so transition starts cleanly from current frame
    void incoming.offsetWidth;
    incoming.classList.add('is-active');
    incoming.removeAttribute('aria-hidden');
    outgoing.setAttribute('aria-hidden', 'true');
    state.activePhotoSlot = state.activePhotoSlot === 'A' ? 'B' : 'A';

    // Masked kinetic title update (interruptible)
    const displayTitle = customTitle || preset.name;
    const displayWord = customShort || preset.shortName || displayTitle.toUpperCase();
    const backWord = document.getElementById('heroBackdropWord');
    const titleInner = document.getElementById('heroTitleInner');
    clearTimeout(textSwapTimer);

    if (prefersReducedMotion()) {
      backWord.textContent = displayWord;
      titleInner.textContent = displayTitle;
    } else {
      backWord.classList.add('is-swapping');
      titleInner.classList.add('is-swapping');
      textSwapTimer = setTimeout(() => {
        backWord.textContent = displayWord;
        titleInner.textContent = displayTitle;
        requestAnimationFrame(() => {
          backWord.classList.remove('is-swapping');
          titleInner.classList.remove('is-swapping');
        });
      }, 140);
    }

    const idx = CAR_PRESETS.findIndex((p) => p.id === preset.id);
    if (idx >= 0) {
      state.heroCarIndex = idx;
      document.getElementById('heroCounter').textContent =
        `${String(idx + 1).padStart(2, '0')} / ${String(CAR_PRESETS.length).padStart(2, '0')}`;
    }
  }

  function syncHeroLiveTelemetry(calc) {
    const activePreset = CAR_PRESETS.find((p) => p.id === state.activePresetId);
    const countryName = (COUNTRY_PRESETS[state.country]?.name || 'Импорт').toUpperCase();

    document.getElementById('heroCountry').textContent = `${countryName} · ${calc.cur}`;

    const badge = document.getElementById('heroUtilBadge');
    badge.classList.remove('is-comm', 'is-caution');
    if (calc.util.isCommercial) {
      badge.classList.add('is-comm');
      badge.textContent = `Ком. утиль ${rub(calc.util.amount)}`;
    } else if (calc.util.isBorderline) {
      badge.classList.add('is-caution');
      badge.textContent = `Погранично · ${calc.kw.toFixed(1)} кВт`;
    } else {
      badge.textContent = `Льготный утиль ${rub(calc.util.amount)}`;
    }

    if (!activePreset && state.customLabel) {
      document.getElementById('heroTitleInner').textContent = state.customLabel;
    } else if (!activePreset) {
      document.getElementById('heroTitleInner').textContent = 'Свой расчёт';
    }

    const ccPart = calc.fuel === 'ev' ? 'Электро' : `${calc.cc.toLocaleString('ru-RU')} см³`;
    document.getElementById('heroSpecsLine').textContent =
      `${ccPart} · ${Math.round(calc.hp)} л.с. (${calc.kw.toFixed(1)} кВт) · ${AGE_LABELS[state.age]} · ${FUEL_LABELS[calc.fuel]}`;

    document.getElementById('heroTurnkeyShort').textContent = rubShortMln(calc.total);
  }

  /* ==========================================================================
     MAIN CALCULATOR UPDATE
     ========================================================================== */
  function calculate() {
    const priceInput = document.getElementById('carPrice');
    const rawPriceInput = Number(priceInput.value);
    const priceCombo = document.getElementById('priceCombo');
    const priceError = document.getElementById('priceError');

    if (isNaN(rawPriceInput) || rawPriceInput < 0) {
      priceCombo.classList.add('is-invalid');
      priceError.textContent = 'Укажите положительную стоимость';
    } else {
      priceCombo.classList.remove('is-invalid');
      priceError.textContent = '';
    }

    const rawPrice = Math.max(0, rawPriceInput || 0);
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
    const convEl = document.getElementById('powerConvertHint');
    if (state.fuel === 'parallel') {
      convEl.textContent = `ДВС ${baseKw.toFixed(1)} + электро ${elecKw} = ${totalKw.toFixed(2)} кВт (${totalHp.toFixed(1)} л.с.)`;
    } else {
      convEl.textContent = pUnit === 'kw'
        ? `= ${totalHp.toFixed(2)} л.с. · лимит ФТС ровно ${limText} кВт`
        : `= ${baseKw.toFixed(2)} кВт · ФТС считает строго по кВт`;
    }

    document.getElementById('extrasInputs').classList.toggle('disabled', !incExtras);

    const priceRub = rawPrice * (rates[cur] || 1);
    document.getElementById('priceRubHint').textContent = `≈ ${rub(priceRub)}`;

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

    lastCalc = {
      rawPrice, cur, priceRub, cc, hp: totalHp, kw: totalKw,
      fuel: state.fuel, clearance, dutyRub: duty.dutyRub, dutyNote: duty.note,
      util, spreadPct, bankFee, logisticsTotal, delivery, broker, commission, total
    };

    // Update Odometer Total (only changed digits animate)
    const formattedTotal = rub(total);
    renderOdometer(document.getElementById('totalPrice'), formattedTotal);

    const overpayPct = priceRub > 0 ? Math.round(((total - priceRub) / priceRub) * 100) : 0;
    const subText = `Таможня, перевод и пригон: +${rub(total - priceRub)} (+${overpayPct}% к инвойсу)`;
    document.getElementById('totalSub').textContent = subText;

    // Compact Utilization Pill in Monolith
    const pill = document.getElementById('calcUtilPill');
    pill.classList.remove('is-caution', 'is-comm');
    if (util.isCommercial) {
      pill.classList.add('is-comm');
      pill.textContent = `Ком. утиль ${rub(util.amount)}`;
    } else if (util.isBorderline) {
      pill.classList.add('is-caution');
      pill.textContent = `Погранично · ${rub(util.amount)}`;
    } else {
      pill.textContent = `Льготный утиль ${rub(util.amount)}`;
    }

    // Advanced Summary Pill
    document.getElementById('advancedSummary').textContent =
      `${FUEL_LABELS[state.fuel]} · ${state.purpose === 'personal' ? 'Для себя' : 'Юрлицо'} · ${incExtras ? 'с логистикой' : 'без логистики'}`;

    // Sync Hero Left Telemetry
    syncHeroLiveTelemetry(lastCalc);

    // Sync Detailed Breakdown Drawer
    renderDrawerContent(lastCalc, formattedTotal, subText);
    window.dispatchEvent(new CustomEvent('tamozhnya:calc', { detail: lastCalc }));
  }

  function renderDrawerContent(c, formattedTotal, subText) {
    document.getElementById('drawerTotalPrice').textContent = formattedTotal;
    document.getElementById('drawerTotalSub').textContent = subText;

    const alertEl = document.getElementById('utilAlert');
    if (c.util.isCommercial) {
      const savings = c.util.amount - (c.util.prefAmount || 5200);
      alertEl.className = 'status-banner warn';
      alertEl.innerHTML = `<strong>${c.util.reason}</strong>${state.purpose === 'personal' && c.kw > c.util.kwLimit ? ` Версия до ${c.util.kwLimit} кВт (${c.util.hpLimit} л.с.) сэкономит <strong>${rub(savings)}</strong>.` : ''}`;
    } else if (c.util.isBorderline) {
      alertEl.className = 'status-banner caution';
      alertEl.innerHTML = `<strong>Пограничная мощность (${c.kw.toFixed(2)} кВт)!</strong> Формально льгота (${rub(c.util.amount)}) проходит до 117,68 кВт включительно, но перед покупкой проверь точные кВт в инвойсе и заводском сертификате: если там <strong>118 кВт</strong> (как у VAG 1.5 TSI — 160,44 л.с.), утильсбор вырастет до <strong>${rub(c.util.commercialAmount)}</strong>!`;
    } else {
      alertEl.className = 'status-banner ok';
      alertEl.innerHTML = `<strong>${c.util.reason}.</strong> Утильсбор составит всего <strong>${rub(c.util.amount)}</strong>.`;
    }

    const safe = Math.max(1, c.total);
    const pCar = (c.priceRub / safe) * 100;
    const pDuty = ((c.dutyRub + c.clearance) / safe) * 100;
    const pUtil = (c.util.amount / safe) * 100;
    const pLog = (c.logisticsTotal / safe) * 100;

    document.getElementById('drawerChartPcts').textContent =
      `Авто ${Math.round(pCar)}% · Таможня ${Math.round(pDuty + pUtil)}% · Пригон ${Math.round(pLog)}%`;

    document.getElementById('stackBar').innerHTML = `
      <div class="comp-seg sw-car" style="width:${pCar.toFixed(1)}%"></div>
      <div class="comp-seg sw-duty" style="width:${pDuty.toFixed(1)}%"></div>
      <div class="comp-seg sw-util" style="width:${pUtil.toFixed(1)}%"></div>
      <div class="comp-seg sw-log" style="width:${pLog.toFixed(1)}%"></div>
    `;

    const incExtras = document.getElementById('includeExtras').checked;
    document.getElementById('breakdown').innerHTML = `
      <div class="r-row">
        <div><span class="r-row-label">Автомобиль по инвойсу</span><span class="r-row-sub">${c.rawPrice.toLocaleString('ru-RU')} ${c.cur}</span></div>
        <span class="r-row-val">${rub(c.priceRub)}</span>
      </div>
      <div class="r-row">
        <div><span class="r-row-label">Таможенная пошлина</span><span class="r-row-sub">${c.dutyNote}</span></div>
        <span class="r-row-val">${rub(c.dutyRub)}</span>
      </div>
      <div class="r-row">
        <div><span class="r-row-label">Таможенный сбор</span></div>
        <span class="r-row-val">${rub(c.clearance)}</span>
      </div>
      <div class="r-row ${c.util.isCommercial ? 'warn' : 'ok'}">
        <div><span class="r-row-label">Утилизационный сбор</span><span class="r-row-sub">${c.util.isCommercial ? 'коммерческий' : 'льготный'} · ${c.kw.toFixed(2)} кВт</span></div>
        <span class="r-row-val">${rub(c.util.amount)}</span>
      </div>
      ${incExtras && c.bankFee > 0 ? `
        <div class="r-row">
          <div><span class="r-row-label">Банковский перевод и спред</span><span class="r-row-sub">${c.spreadPct}% от инвойса</span></div>
          <span class="r-row-val">${rub(c.bankFee)}</span>
        </div>
      ` : ''}
      ${incExtras ? `
        <div class="r-row">
          <div><span class="r-row-label">Доставка, СБКТС, подбор</span><span class="r-row-sub">${rub(c.delivery)} + ${rub(c.broker)} + ${rub(c.commission)}</span></div>
          <span class="r-row-val">${rub(c.delivery + c.broker + c.commission)}</span>
        </div>
      ` : ''}
    `;

    // Sync RF Market comparison both inline & inside drawer
    const rfVal = Number(document.getElementById('rfMarketPrice').value) || 0;
    const rfOut = document.getElementById('rfCompareOut');
    const rfInline = document.getElementById('rfCompareInline');
    if (rfVal > 100000) {
      const diff = rfVal - c.total;
      const cls = diff >= 0 ? 'win' : 'loss';
      const msg = diff >= 0
        ? `Выгода пригона: экономия ${rub(diff)} по сравнению с РФ`
        : `Пригон дороже рынка РФ на ${rub(Math.abs(diff))} — выгоднее купить в РФ`;
      rfOut.className = `rf-compare-out ${cls}`;
      rfOut.textContent = msg;
      rfInline.className = `rf-inline ${cls}`;
      rfInline.textContent = msg;
    } else {
      rfOut.classList.add('is-hidden');
      rfInline.classList.add('is-hidden');
    }
  }

  /* ==========================================================================
     LOADING VEHICLES & PRESETS
     ========================================================================== */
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
    const isEv = state.fuel === 'ev';
    document.getElementById('ccWrap').classList.toggle('is-hidden', isEv);
    document.getElementById('enginePowerGrid').classList.toggle('is-single', isEv);
    document.getElementById('hybridElecWrap').classList.toggle('is-hidden', state.fuel !== 'parallel');

    const isEvLim = state.fuel === 'ev' || state.fuel === 'series';
    document.getElementById('powerMainLabel').textContent = state.fuel === 'parallel'
      ? 'Мощность ДВС'
      : isEvLim ? '30-мин электромотор' : 'Мощность';
    document.getElementById('hpLimitHint').textContent = isEvLim ? '≤ 58,84 кВт' : '≤ 117,68 кВт';
  }

  function loadVehicleIntoCalc(v, opts = {}) {
    applyCountry(v.country);
    document.getElementById('carPrice').value = v.price;
    document.getElementById('currency').value = v.cur;
    setSeg('ageSeg', 'age', v.age);
    setSeg('fuelSeg', 'fuel', v.fuel);
    if (v.cc) document.getElementById('engineCc').value = v.cc;
    document.getElementById('powerUnit').value = v.unit || 'kw';
    document.getElementById('powerVal').value = v.power ?? v.kw;
    if (typeof v.elecKw === 'number') document.getElementById('elecKw').value = v.elecKw;
    const rfVal = v.rfPrice || v.rf || '';
    document.getElementById('rfMarketPrice').value = rfVal;
    document.getElementById('drawerRfMarketPrice').value = rfVal;
    setSeg('purposeSeg', 'purpose', v.purpose || 'personal');

    state.activePresetId = v.id || null;
    state.customLabel = v.id ? null : v.name;

    if (v.img1600) {
      setHeroVisual(v, v.name, v.shortName);
    } else if (opts.fallbackVisualCountry) {
      const match = CAR_PRESETS.find((p) => p.country === opts.fallbackVisualCountry) || CAR_PRESETS[0];
      const shortWord = (v.name || '').split('(')[0].trim().split(/\s+/).slice(0, 2).join(' ').toUpperCase();
      setHeroVisual(match, v.name, shortWord);
    }

    syncFuelUI();
    renderPresets();
    calculate();
  }

  function renderPresets() {
    const grid = document.getElementById('presetsGrid');
    grid.innerHTML = '';
    for (const p of CAR_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      const isSelected = state.activePresetId === p.id;
      btn.className = 'car-tab' + (isSelected ? ' is-active' : '');
      btn.setAttribute('aria-selected', String(isSelected));
      const pText = p.unit === 'kw' ? `${p.power} кВт` : `${p.power} л.с.`;
      btn.innerHTML = `
        <span class="car-tab-name">${p.name}</span>
        <span class="car-tab-meta">${p.cc ? (p.cc / 1000).toFixed(1) + ' л · ' : ''}${pText}</span>
      `;
      btn.onclick = () => loadVehicleIntoCalc(p);
      grid.appendChild(btn);
    }
  }

  function stepHeroCar(delta) {
    const nextIdx = (state.heroCarIndex + delta + CAR_PRESETS.length) % CAR_PRESETS.length;
    loadVehicleIntoCalc(CAR_PRESETS[nextIdx]);
  }

  /* ==========================================================================
     MULTI-SLIDE HORIZONTAL SCROLL SHOWCASE (3 CARS × 3 SLIDES = 9 SLIDES)
     Vertical scroll glides outgoing car RIGHT and incoming slide in from LEFT
     ========================================================================== */
  let cinemaTitleTimer = null;
  let lastCinemaCarIdx = -1;

  function updateCinemaHud(slideIdx, force = false) {
    if (!force && slideIdx === state.activeCinemaIdx) return;
    state.activeCinemaIdx = slideIdx;
    const item = CINEMA_STORY[slideIdx];
    if (!item) return;
    const preset = CAR_PRESETS.find((p) => p.id === item.presetId) || CAR_PRESETS[0];
    const est = computeVehicleEstimate(preset);
    const safe = Math.max(1, est.total);
    const pCar = (est.priceRub / safe) * 100;
    const pDuty = ((est.dutyRub + est.clearance) / safe) * 100;
    const pUtil = (est.util.amount / safe) * 100;
    const pLog = (est.logisticsTotal / safe) * 100;

    document.getElementById('cinemaChapterNum').textContent =
      `${String(slideIdx + 1).padStart(2, '0')} / ${String(CINEMA_STORY.length).padStart(2, '0')}`;
    document.getElementById('cinemaLocation').textContent = item.tag;
    document.getElementById('cinemaSlideHeading').textContent = item.heading;
    document.getElementById('cinemaNote').textContent = item.note;
    document.getElementById('cinemaAccentRule').style.backgroundColor = preset.accent;

    // Update animated feature list for current slide
    const featEl = document.getElementById('cinemaFeatures');
    if (featEl) {
      featEl.innerHTML = item.features.map((f) => `<li>${f}</li>`).join('');
    }

    // Animate car title only when switching between different vehicles
    const titleEl = document.getElementById('cinemaTitle');
    if (force || lastCinemaCarIdx !== item.carIdx) {
      lastCinemaCarIdx = item.carIdx;
      clearTimeout(cinemaTitleTimer);
      if (force || prefersReducedMotion()) {
        titleEl.textContent = preset.name;
        titleEl.classList.remove('is-swapping');
      } else {
        titleEl.classList.add('is-swapping');
        cinemaTitleTimer = setTimeout(() => {
          titleEl.textContent = preset.name;
          requestAnimationFrame(() => titleEl.classList.remove('is-swapping'));
        }, 120);
      }
    }

    // Sync top car tabs & sub-step pills
    document.querySelectorAll('#cinemaCarTabs .ccar-tab').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === item.carIdx);
    });
    document.querySelectorAll('#cinemaSubsteps .substep-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === item.subIdx);
    });

    document.getElementById('cSpecEngine').textContent =
      preset.fuel === 'ev' ? 'Электропривод' : `${preset.cc.toLocaleString('ru-RU')} см³ · ${FUEL_LABELS[preset.fuel]}`;
    document.getElementById('cSpecPower').textContent =
      `${Math.round(est.totalHp)} л.с. · ${est.totalKw.toFixed(1)} кВт`;
    document.getElementById('cSpecUtil').textContent =
      `${rub(est.util.amount)} (${est.util.isCommercial ? 'комм.' : 'льгота'})`;

    document.getElementById('cBarCar').style.flexBasis = `${pCar.toFixed(1)}%`;
    document.getElementById('cBarDuty').style.flexBasis = `${pDuty.toFixed(1)}%`;
    document.getElementById('cBarUtil').style.flexBasis = `${pUtil.toFixed(1)}%`;
    document.getElementById('cBarLog').style.flexBasis = `${pLog.toFixed(1)}%`;

    document.getElementById('cStructureMeta').textContent =
      `Авто ${Math.round(pCar)}% · Таможня ${Math.round(pDuty + pUtil)}% · Пригон ${Math.round(pLog)}%`;

    document.getElementById('cinemaPriceShort').textContent = rubShortMln(est.total);
    document.getElementById('cinemaPriceExact').textContent = rub(est.total);
  }

  function initScrollCinema() {
    const track = document.getElementById('cinema');
    const viewport = document.getElementById('cinemaSlidesViewport');
    const progressFill = document.getElementById('cinemaProgressFill');
    const header = document.getElementById('siteHeader');
    const gallery = document.querySelector('.gallery-surface');
    const heroBackdrop = document.querySelector('.hero-backdrop-type');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const sections = ['calcTop', 'cinema', 'rules'].map((id) => document.getElementById(id));

    // Mount all 9 horizontal-glide slides cleanly inside viewport
    if (viewport) {
      viewport.innerHTML = CINEMA_STORY.map((s, i) => `
        <figure class="cinema-hslide" data-slide="${i}">
          <img src="${s.img}" width="1280" height="720" alt="${s.alt}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" />
        </figure>
      `).join('');
    }
    const slides = Array.from(document.querySelectorAll('.cinema-hslide'));

    let rafId = null;

    function scrollToSlide(targetIdx) {
      if (!track) return;
      const clamped = Math.max(0, Math.min(CINEMA_STORY.length - 1, targetIdx));
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetY = track.offsetTop + (clamped / (CINEMA_STORY.length - 1)) * scrollable;
      window.scrollTo({ top: targetY, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }

    function renderScrollFrame() {
      rafId = null;
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 900;
      const reduce = prefersReducedMotion();

      header.classList.toggle('is-scrolled', scrollY > 40);
      if (state.activeView === 'catalog') {
        header.classList.remove('is-light');
        navLinks.forEach((a) => a.classList.remove('is-active'));
        return;
      }
      if (gallery) {
        const gTop = gallery.getBoundingClientRect().top;
        header.classList.toggle('is-light', gTop <= 62);
      }

      let currentSection = 'calcTop';
      for (const sec of sections) {
        if (!sec) continue;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= vh * 0.38) currentSection = sec.id;
      }
      navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === currentSection));

      if (heroBackdrop && !reduce && scrollY < vh * 1.1) {
        const shift = Math.min(scrollY * 0.1, 60);
        heroBackdrop.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }

      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - vh);
      const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const slideFloat = rawProgress * (CINEMA_STORY.length - 1);

      if (progressFill) {
        progressFill.style.transform = `scaleX(${Math.max(0.06, rawProgress).toFixed(4)})`;
      }

      const activeIdx = Math.min(CINEMA_STORY.length - 1, Math.round(slideFloat));
      updateCinemaHud(activeIdx, false);

      // Horizontal glide: scrolling DOWN slides outgoing car RIGHT (+100%) and brings next slide in from LEFT!
      slides.forEach((slide, i) => {
        if (reduce) {
          slide.style.transform = 'none';
          slide.style.opacity = i === activeIdx ? '1' : '0';
          return;
        }
        const delta = slideFloat - i; // 0 = active center, +1 = exited to the right, -1 = waiting on the left
        if (delta <= -1 || delta >= 1) {
          slide.style.opacity = '0';
          slide.style.transform = delta >= 1 ? 'translate3d(105%, 0, 0)' : 'translate3d(-32%, 0, 0)';
        } else if (delta >= 0) {
          // Outgoing slide glides smoothly to the RIGHT
          const tx = delta * 105;
          const op = Math.max(0, 1 - delta * 1.15);
          slide.style.transform = `translate3d(${tx.toFixed(2)}%, 0, 0) scale(${(1 - delta * 0.04).toFixed(4)})`;
          slide.style.opacity = op.toFixed(3);
          slide.style.zIndex = '2';
        } else {
          // Incoming slide glides cleanly in from the LEFT into center
          const enter = 1 + delta; // 0 -> 1
          const tx = -(1 - enter) * 26;
          const sc = 1.045 - enter * 0.045;
          slide.style.transform = `translate3d(${tx.toFixed(2)}%, 0, 0) scale(${sc.toFixed(4)})`;
          slide.style.opacity = Math.min(1, enter * 1.15).toFixed(3);
          slide.style.zIndex = '1';
        }
      });
    }

    function requestScrollRender() {
      if (rafId === null) {
        rafId = requestAnimationFrame(renderScrollFrame);
      }
    }

    window.addEventListener('scroll', requestScrollRender, { passive: true });
    window.addEventListener('resize', requestScrollRender, { passive: true });

    // Top car chapter jumps
    document.querySelectorAll('#cinemaCarTabs .ccar-tab').forEach((btn) => {
      btn.addEventListener('click', () => scrollToSlide(Number(btn.dataset.jumpSlide)));
    });

    // Sub-step jumps (01 Экстерьер / 02 Салон / 03 Технологии for active car)
    document.querySelectorAll('#cinemaSubsteps .substep-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = CINEMA_STORY[state.activeCinemaIdx] || CINEMA_STORY[0];
        scrollToSlide(cur.carIdx * 3 + Number(btn.dataset.sub));
      });
    });

    // Transfer current showcase car to calculator in one click
    document.getElementById('cinemaTransferBtn').addEventListener('click', () => {
      const item = CINEMA_STORY[state.activeCinemaIdx];
      const preset = CAR_PRESETS.find((p) => p.id === item?.presetId);
      if (!preset) return;
      loadVehicleIntoCalc(preset);
      document.getElementById('calcTop').scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
      showToast(`Подставлено в калькулятор: ${preset.name}`);
    });

    updateCinemaHud(0, true);
    renderScrollFrame();
  }

  /* ==========================================================================
     DETAILED BREAKDOWN DRAWER (ACCESSIBLE + 1:1 POINTER SWIPE-TO-DISMISS)
     ========================================================================== */
  function openDrawer(triggerEl) {
    lastDrawerTrigger = triggerEl || document.activeElement;
    state.drawerOpen = true;
    const root = document.getElementById('breakdownDrawer');
    const sheet = document.getElementById('drawerSheet');
    sheet.style.transform = '';
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('drawerCloseBtn').focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    const root = document.getElementById('breakdownDrawer');
    const sheet = document.getElementById('drawerSheet');
    sheet.classList.remove('is-dragging');
    sheet.style.transform = '';
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastDrawerTrigger && typeof lastDrawerTrigger.focus === 'function') {
      lastDrawerTrigger.focus({ preventScroll: true });
    }
  }

  function initDrawerGestures() {
    const handle = document.getElementById('drawerDragHandle');
    const sheet = document.getElementById('drawerSheet');
    const backdrop = document.getElementById('drawerBackdrop');
    if (!handle || !sheet) return;

    let dragging = false;
    let startY = 0;
    let currentY = 0;
    let startTime = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (window.innerWidth > 767 || dragging) return;
      dragging = true;
      startY = e.clientY;
      currentY = 0;
      startTime = performance.now();
      sheet.classList.add('is-dragging');
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = e.clientY - startY;
      // Rubber-band resistance when pulling upward past top boundary
      if (dy < 0) {
        currentY = (dy * 120 * 0.35) / (120 + 0.35 * Math.abs(dy));
      } else {
        currentY = dy;
      }
      sheet.style.transform = `translate3d(0, ${currentY}px, 0)`;
      const fade = Math.max(0.1, 1 - Math.max(0, currentY) / 360);
      backdrop.style.opacity = String(fade);
    });

    function finishDrag() {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('is-dragging');
      backdrop.style.opacity = '';
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = currentY / elapsed; // px/ms
      // Velocity projection or distance threshold (Apple HIG & Emil gestures)
      if (currentY > 110 || velocity > 0.45) {
        closeDrawer();
      } else {
        sheet.style.transform = '';
      }
    }

    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
  }

  /* ==========================================================================
     HERO HORIZONTAL SWIPE SUPPORT (TOUCH CAROUSEL GESTURE)
     ========================================================================== */
  function initHeroSwipe() {
    const media = document.getElementById('heroMedia');
    const editorial = document.querySelector('.hero-editorial');
    const targets = [media, editorial].filter(Boolean);
    let sx = 0;
    let sy = 0;
    let tracking = false;

    targets.forEach((el) => {
      el.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        tracking = true;
      }, { passive: true });

      el.addEventListener('touchend', (e) => {
        if (!tracking || !e.changedTouches.length) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepHeroCar(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    });
  }

  /* ==========================================================================
     WELCOME INTRO ANIMATION: LED HEADLIGHTS IGNITION -> CAR EMERGES ON BLACK
     ========================================================================== */
  function runWelcomeIntro() {
    const overlay = document.getElementById('introOverlay');
    const heroStage = document.getElementById('calcTop');
    if (!overlay) return;

    if (prefersReducedMotion()) {
      overlay.classList.add('is-done');
      return;
    }

    const skipBtn = document.getElementById('introSkipBtn');
    let finished = false;
    const timers = [];

    function finishIntro(instant = false) {
      if (finished) return;
      finished = true;
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener('keydown', onKeySkip);

      overlay.classList.add('is-revealing');
      if (heroStage) {
        heroStage.classList.add('is-entering');
        setTimeout(() => heroStage.classList.remove('is-entering'), 820);
      }
      setTimeout(() => {
        overlay.classList.add('is-done');
      }, instant ? 240 : 540);
    }

    function onKeySkip(e) {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        finishIntro(true);
      }
    }

    if (skipBtn) skipBtn.addEventListener('click', (e) => { e.stopPropagation(); finishIntro(true); });
    overlay.addEventListener('click', () => finishIntro(true));
    window.addEventListener('keydown', onKeySkip);

    // Beat 1 (first frame): LED headlights ignite sharply out of pitch-black darkness
    requestAnimationFrame(() => overlay.classList.add('is-ignited'));
    // Beat 2 (760ms): Sculpted car emerges smoothly from the black void behind its lit headlights
    timers.push(setTimeout(() => overlay.classList.add('is-car-visible'), 760));
    // Beat 3 (1980ms): Seamless dissolve directly into the pitch-black Hero stage
    timers.push(setTimeout(() => finishIntro(false), 1980));
  }

  /* ==========================================================================
     PRIMARY TAB SWITCHER (MAIN CALCULATOR <-> DARK 50-CAR CATALOG)
     ========================================================================== */
  function switchView(view, opts = {}) {
    if (view !== 'main' && view !== 'catalog') view = 'main';
    state.activeView = view;

    const mainEl = document.getElementById('viewMain');
    const catEl = document.getElementById('viewCatalog');
    const header = document.getElementById('siteHeader');
    const tabsWrap = document.getElementById('mainViewTabs');
    const thumb = tabsWrap?.querySelector('.view-tabs-thumb');

    if (mainEl) mainEl.hidden = view !== 'main';
    if (catEl) catEl.hidden = view !== 'catalog';

    document.querySelectorAll('#mainViewTabs .view-tab').forEach((btn, idx) => {
      const isAct = btn.dataset.view === view;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
      if (isAct && thumb) {
        thumb.style.transform = `translate3d(${idx * 100}%, 0, 0)`;
      }
    });

    if (view === 'catalog') {
      header.classList.remove('is-light');
      updateSegThumb('catFilterSeg');
      renderCatalog();
    }

    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (!opts.skipHash) {
      const nextHash = view === 'catalog' ? '#catalog' : (opts.anchor ? `#${opts.anchor}` : '#calcTop');
      try {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', nextHash);
        } else {
          window.location.hash = nextHash;
        }
      } catch (e) {}
    }

    // Trigger scroll sync for header & sticky cinema
    window.dispatchEvent(new Event('scroll'));
  }

  /* ==========================================================================
     DARK 50-CAR CATALOG & SAVED HISTORY
     ========================================================================== */
  function getCatalogPool() {
    return [...CATALOG_50, ...liveExternalItems];
  }

  async function initStaticFeed() {
    try {
      const res = await fetch(`feed/meta.json?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
      if (!res.ok) return;
      liveFeedMeta = await res.json();
      await loadNextLiveFeedPage();
      renderCatalog(false);
    } catch {}
  }

  async function loadNextLiveFeedPage() {
    if (liveApiLoading || liveApiExhausted) return false;

    // Priority 1: static paginated JSON feed generated by Mac / Raspberry Pi worker (feed/page-N.json)
    if (liveFeedMeta && liveFeedNextPage <= (liveFeedMeta.totalPages || 0)) {
      liveApiLoading = true;
      try {
        const res = await fetch(`feed/page-${liveFeedNextPage}.json?t=${encodeURIComponent(liveFeedMeta.updatedAt || '')}`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length) {
          const seen = new Set(liveExternalItems.map((x) => x.slug));
          for (const r of rows) {
            if (r?.slug && !seen.has(r.slug)) liveExternalItems.push(r);
          }
          liveFeedNextPage += 1;
          if (liveFeedNextPage > liveFeedMeta.totalPages) liveApiExhausted = true;
          return true;
        }
        liveApiExhausted = true;
        return false;
      } catch {
        liveApiExhausted = true;
        return false;
      } finally {
        liveApiLoading = false;
      }
    }

    // Priority 2: optional live API URL override (window.TAMOZHNYA_LIVE_API)
    const apiBase = window.TAMOZHNYA_LIVE_API || (() => { try { return localStorage.getItem('tamozhnya_live_api'); } catch { return null; } })();
    if (!apiBase) {
      liveApiExhausted = true;
      return false;
    }
    liveApiLoading = true;
    try {
      const qs = new URLSearchParams({
        page: String(liveFeedNextPage),
        country: state.catFilter,
        drive: state.catDrive,
        trans: state.catTrans,
        options: Array.from(state.catOptions).join(',')
      });
      const res = await fetch(`${apiBase.replace(/\/$/, '')}/api/listings?${qs.toString()}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const rows = Array.isArray(data?.listings) ? data.listings : [];
      if (!rows.length) {
        liveApiExhausted = true;
        return false;
      }
      liveExternalItems = liveExternalItems.concat(rows);
      liveFeedNextPage += 1;
      return true;
    } catch {
      liveApiExhausted = true;
      return false;
    } finally {
      liveApiLoading = false;
    }
  }

  function updateExtFilterBadge() {
    const count =
      (state.catDrive !== 'all' ? 1 : 0) +
      (state.catTrans !== 'all' ? 1 : 0) +
      (state.catMinBudget > 0 ? 1 : 0) +
      (state.catMaxBudget > 0 ? 1 : 0) +
      (state.catMaxMileage > 0 ? 1 : 0) +
      (state.catAge !== 'all' ? 1 : 0) +
      (state.catSource !== 'all' ? 1 : 0) +
      (state.catFuel !== 'all' ? 1 : 0) +
      state.catOptions.size;
    const badge = document.getElementById('catExtCount');
    if (badge) {
      badge.textContent = String(count);
      badge.classList.toggle('is-hidden', count === 0);
    }
    const favBadge = document.getElementById('catFavCount');
    if (favBadge) {
      favBadge.textContent = String(favSlugs.size);
      favBadge.classList.toggle('is-hidden', favSlugs.size === 0);
    }
  }

  function buildEnrichedCatalogEntries() {
    return getCatalogPool().map((item) => {
      const spec = item.opts ? { drive: item.drive || 'FWD', trans: item.trans || 'AT', opts: item.opts } : (CATALOG_SPECS[item.slug] || { drive: 'FWD', trans: 'AT', opts: [] });
      const est = computeVehicleEstimate({
        ...item,
        unit: 'kw',
        power: item.kw,
        elecKw: item.elecKw || 0,
        purpose: 'personal'
      });
      const effectiveTotal = item.turnkeyRub ? item.turnkeyRub : est.total;
      const savings = (item.rf || 0) - effectiveTotal;
      return { item, spec, est, effectiveTotal, savings, isComm: est.util.isCommercial };
    });
  }

  function toggleCompare(slug) {
    const idx = compareSlugs.indexOf(slug);
    if (idx >= 0) {
      compareSlugs.splice(idx, 1);
    } else {
      if (compareSlugs.length >= 4) {
        showToast('В сравнении максимум 4 автомобиля — уберите один');
        return;
      }
      compareSlugs.push(slug);
    }
    persistFavsAndCompare();
    renderCatalog(false);
    window.dispatchEvent(new CustomEvent('tamozhnya:compare'));
  }

  function clearCompare() {
    compareSlugs = [];
    persistFavsAndCompare();
    renderCatalog(false);
    window.dispatchEvent(new CustomEvent('tamozhnya:compare'));
  }

  function renderCatalog(resetVisible = true) {
    const grid = document.getElementById('catalogGrid');
    const emptyEl = document.getElementById('catalogEmpty');
    if (!grid) return;

    if (resetVisible) {
      state.catVisibleCount = 12;
    }

    updateExtFilterBadge();
    const q = state.catQuery.trim().toLowerCase();

    // Compute live estimate + attach specs/options for every vehicle
    const enriched = buildEnrichedCatalogEntries();

    const totalPoolDisplay = CATALOG_50.length + (liveFeedMeta?.totalItems || liveExternalItems.length);
    const totalPref = enriched.filter((x) => !x.isComm).length;
    const statTotal = document.getElementById('catStatTotal');
    const statPref = document.getElementById('catStatPref');
    const headCount = document.getElementById('headerCatalogCount');
    if (statTotal) statTotal.textContent = `${totalPoolDisplay}+`;
    if (statPref) statPref.textContent = String(totalPref);
    if (headCount) headCount.textContent = `${totalPoolDisplay}+`;

    let list = enriched.filter(({ item, spec, effectiveTotal, isComm }) => {
      if (state.catFavOnly && !favSlugs.has(item.slug)) return false;
      if (state.catFilter !== 'all' && item.country !== state.catFilter) return false;
      if (state.catBody !== 'all' && item.body !== state.catBody) return false;
      if (state.catOnlyPref && isComm) return false;
      if (state.catDrive !== 'all' && spec.drive !== state.catDrive) return false;
      if (state.catTrans !== 'all' && spec.trans !== state.catTrans) return false;
      if (state.catFuel !== 'all' && item.fuel !== state.catFuel) return false;
      if (state.catAge !== 'all' && item.age !== state.catAge) return false;
      if (state.catSource === 'live' && !item.isLive) return false;
      if (state.catSource === 'curated' && item.isLive) return false;
      if (state.catMinBudget > 0 && effectiveTotal < state.catMinBudget) return false;
      if (state.catMaxBudget > 0 && effectiveTotal > state.catMaxBudget) return false;
      if (state.catMaxMileage > 0 && item.mileageKm && item.mileageKm > state.catMaxMileage) return false;
      if (state.catOptions.size > 0) {
        for (const reqOpt of state.catOptions) {
          if (!spec.opts.includes(reqOpt)) return false;
        }
      }
      if (q) {
        const optText = spec.opts.map((o) => OPTION_LABELS[o] || '').join(' ');
        const hay = `${item.name} ${item.note} ${spec.drive} ${spec.trans} ${optText} ${COUNTRY_PRESETS[item.country]?.name || ''} ${BODY_LABELS[item.body] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort
    list.sort((a, b) => {
      switch (state.catSort) {
        case 'price_asc':
          return a.effectiveTotal - b.effectiveTotal;
        case 'price_desc':
          return b.effectiveTotal - a.effectiveTotal;
        case 'savings':
          return b.savings - a.savings;
        case 'power_desc':
          if (a.isComm !== b.isComm) return a.isComm ? 1 : -1;
          return b.item.kw - a.item.kw;
        case 'priority':
        default:
          if (a.isComm !== b.isComm) return a.isComm ? 1 : -1;
          return a.effectiveTotal - b.effectiveTotal;
      }
    });

    const visibleList = list.slice(0, state.catVisibleCount);
    const hasMoreLocal = list.length > visibleList.length;

    const countEl = document.getElementById('catResultsCount');
    if (countEl) countEl.textContent = `Найдено: ${list.length}`;

    grid.innerHTML = '';
    emptyEl.classList.toggle('is-hidden', list.length > 0);

    const frag = document.createDocumentFragment();
    for (const entry of visibleList) {
      const { item, spec, est, effectiveTotal, savings, isComm } = entry;
      const card = document.createElement('article');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      const isBorder = est.util.isBorderline;
      const isFav = favSlugs.has(item.slug);
      const isCmp = compareSlugs.includes(item.slug);
      card.className = 'v-card' + (isComm ? ' is-comm' : '');

      const kwLim = est.util.kwLimit;
      const pct = Math.min(100, (item.kw / kwLim) * 100);
      const fillClass = isComm ? 'is-comm' : isBorder ? 'is-caution' : '';
      const utilLabel = isComm
        ? `Ком. утиль ${rubCompact(est.util.amount)}`
        : `Льгота ${rub(est.util.amount)}`;

      const ccLabel = item.fuel === 'ev' ? 'Электро' : `${(item.cc / 1000).toFixed(1)} л · ${item.cc} см³`;
      const savText = savings >= 0
        ? `Выгода ~${rubCompact(savings)} vs РФ`
        : `Выше РФ на ~${rubCompact(Math.abs(savings))}`;

      const sortedOpts = [...spec.opts].sort((a, b) => (state.catOptions.has(b) ? 1 : 0) - (state.catOptions.has(a) ? 1 : 0));
      const shownOpts = sortedOpts.slice(0, 3);
      const optChipsHtml = [
        `<span class="v-opt-tag">${spec.drive} · ${spec.trans}</span>`,
        ...shownOpts.map((o) => `<span class="v-opt-tag${state.catOptions.has(o) ? ' is-matched' : ''}">${OPTION_LABELS[o] || o}</span>`)
      ].join('');

      const fallbackImg = BODY_FALLBACK_IMG[item.body] || 'assets/catalog/mazda-cx5.webp';
      const imgSrc = item.image_url || (item.isLive ? fallbackImg : `assets/catalog/${item.slug}.webp`);
      const invoiceLine = item.isLive
        ? `${item.sourceLabel || 'Live'}${item.mileageKm ? ' · ' + Math.round(item.mileageKm / 1000) + ' тыс. км' : ''}`
        : `${item.price.toLocaleString('ru-RU')} ${item.cur}`;

      card.innerHTML = `
        <div class="v-card-media">
          <img
            src="${imgSrc}"
            onerror="this.onerror=null;this.src='${fallbackImg}'"
            width="640"
            height="400"
            alt="${item.name}"
            loading="lazy"
            decoding="async"
          />
          <div class="v-card-media-scrim" aria-hidden="true"></div>
          <div class="v-card-overlay-top">
            <span class="v-card-iso">${item.country.toUpperCase()} · ${item.isLive ? 'LIVE' : (BODY_LABELS[item.body] || '')}</span>
            <span class="v-card-util ${fillClass}">${utilLabel}</span>
          </div>
          <div class="v-card-quick-btns">
            <button type="button" class="v-qbtn${isFav ? ' is-fav' : ''}" data-action="fav" title="В избранное" aria-label="В избранное">♥</button>
            <button type="button" class="v-qbtn${isCmp ? ' is-cmp' : ''}" data-action="cmp" title="Сравнить авто" aria-label="Сравнить авто">⇄</button>
          </div>
        </div>

        <div class="v-card-content">
          <div>
            <h3 class="v-card-name">${item.name}</h3>
            <p class="v-card-note">${item.note}</p>
            <div class="v-card-opts">${optChipsHtml}</div>
          </div>

          <div class="v-kw-meter">
            <div class="v-kw-row">
              <span>${ccLabel} · ${AGE_LABELS[item.age]}</span>
              <span><strong>${item.kw.toFixed(1)} кВт</strong> · ${Math.round(item.hp)} л.с.</span>
            </div>
            <div class="v-kw-track" aria-hidden="true">
              <span class="v-kw-fill ${fillClass}" style="width:${pct.toFixed(1)}%"></span>
            </div>
          </div>

          <div class="v-card-bottom">
            <div class="v-card-price-block">
              <span class="v-card-invoice">${invoiceLine}</span>
              <span class="v-card-total">~${rub(effectiveTotal)}</span>
              <span class="v-card-savings ${savings < 0 ? 'is-loss' : ''}">${item.isLive && !item.rf ? 'Живой лот · нажмите для карточки' : savText}</span>
            </div>
            <span class="v-card-go">
              <span>Подробнее</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
            </span>
          </div>
        </div>
      `;

      const openCard = () => {
        if (window.TAMOZHNYA_FEATURES?.openLotModal) {
          window.TAMOZHNYA_FEATURES.openLotModal(entry, imgSrc, fallbackImg);
        } else {
          const presetMatch = CAR_PRESETS.find((p) => item.name.toLowerCase().includes(p.shortName.toLowerCase().split(' ')[0]) && p.country === item.country);
          loadVehicleIntoCalc(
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
          switchView('main');
          showToast(`Подставлено в калькулятор: ${item.name}`);
        }
      };

      card.addEventListener('click', (e) => {
        const actBtn = e.target.closest('[data-action]');
        if (actBtn) {
          e.stopPropagation();
          const act = actBtn.dataset.action;
          if (act === 'fav') {
            if (favSlugs.has(item.slug)) favSlugs.delete(item.slug);
            else favSlugs.add(item.slug);
            persistFavsAndCompare();
            renderCatalog(false);
            showToast(favSlugs.has(item.slug) ? 'Добавлено в избранное' : 'Убрано из избранного');
          } else if (act === 'cmp') {
            toggleCompare(item.slug);
          }
          return;
        }
        openCard();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });

      frag.appendChild(card);
    }

    grid.appendChild(frag);

    // Update Infinite Scroll / Load More controls
    const hasMorePages = Boolean(liveFeedMeta && liveFeedNextPage <= liveFeedMeta.totalPages);
    const hasMore = hasMoreLocal || hasMorePages;
    const moreBtn = document.getElementById('catalogMoreBtn');
    const feedStatus = document.getElementById('catalogFeedStatus');
    if (moreBtn) {
      moreBtn.classList.toggle('is-hidden', !hasMore);
      moreBtn.textContent = hasMoreLocal
        ? `Показать ещё (${Math.min(12, list.length - visibleList.length)} из оставшихся ${list.length - visibleList.length})`
        : 'Загрузить ещё живые лоты';
    }
    if (feedStatus) {
      const liveDate = liveFeedMeta?.updatedAt ? new Date(liveFeedMeta.updatedAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : null;
      feedStatus.textContent = list.length
        ? `Показано ${visibleList.length} из ${list.length}${liveDate ? ` · Живая лента обновлена ${liveDate}` : ''}`
        : '';
    }
  }

  function initCatalogInfiniteScroll() {
    const sentinel = document.getElementById('catalogScrollSentinel');
    if (!sentinel || !('IntersectionObserver' in window)) return;
    if (catalogObserver) catalogObserver.disconnect();
    catalogObserver = new IntersectionObserver(async (entries) => {
      if (!entries[0]?.isIntersecting || state.activeView !== 'catalog') return;
      const moreBtn = document.getElementById('catalogMoreBtn');
      if (moreBtn && !moreBtn.classList.contains('is-hidden')) {
        state.catVisibleCount += 12;
        renderCatalog(false);
      } else {
        const fetched = await loadNextLiveFeedPage();
        if (fetched) {
          state.catVisibleCount += 12;
          renderCatalog(false);
        }
      }
    }, { rootMargin: '320px 0px' });
    catalogObserver.observe(sentinel);
  }

  function renderHistory() {
    const wrap = document.getElementById('historyList');
    const sec = document.getElementById('historySection');
    if (!history.length) {
      sec.classList.add('is-hidden');
      return;
    }
    sec.classList.remove('is-hidden');
    wrap.innerHTML = history.map((h, idx) => `
      <div class="comp-card">
        <div class="comp-card-top">
          <div class="comp-title">${h.label}</div>
          <button type="button" class="comp-remove" data-remove-idx="${idx}" aria-label="Удалить из сравнения">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div class="comp-price">${rub(h.total)}</div>
        <div class="comp-meta">Авто ${rub(h.priceRub)} · Пошлина ${rub(h.dutyRub)} · Утиль ${rub(h.util)}</div>
      </div>
    `).join('');

    wrap.querySelectorAll('.comp-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.removeIdx);
        history.splice(idx, 1);
        try { localStorage.setItem('customs2026_hist', JSON.stringify(history)); } catch (e) {}
        renderHistory();
      });
    });
  }

  function saveCurrentToHistory() {
    if (!lastCalc) return;
    const c = lastCalc;
    const activePreset = CAR_PRESETS.find((p) => p.id === state.activePresetId);
    const prefix = activePreset ? activePreset.name : (state.customLabel || (c.fuel === 'ev' ? 'Электро' : (c.cc / 1000).toFixed(1) + ' л'));
    const label = `${prefix} · ${c.kw.toFixed(1)} кВт · ${c.rawPrice.toLocaleString('ru-RU')} ${c.cur}`;
    history.unshift({ label, total: c.total, priceRub: c.priceRub, dutyRub: c.dutyRub, util: c.util.amount });
    history = history.slice(0, 6);
    try { localStorage.setItem('customs2026_hist', JSON.stringify(history)); } catch (e) {}
    renderHistory();
    showToast('Добавлено в сравнение');
  }

  /* ==========================================================================
     EVENT BINDINGS
     ========================================================================== */
  function bindEvents() {
    // Segmented controls
    document.querySelectorAll('#countrySeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.activePresetId = null;
        state.customLabel = null;
        applyCountry(b.dataset.country);
        renderPresets();
        calculate();
      });
    });

    document.querySelectorAll('#ageSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.activePresetId = null;
        setSeg('ageSeg', 'age', b.dataset.age);
        renderPresets();
        calculate();
      });
    });

    document.querySelectorAll('#fuelSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.activePresetId = null;
        setSeg('fuelSeg', 'fuel', b.dataset.fuel);
        syncFuelUI();
        renderPresets();
        calculate();
      });
    });

    document.querySelectorAll('#purposeSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        setSeg('purposeSeg', 'purpose', b.dataset.purpose);
        calculate();
      });
    });

    // Primary View Tabs (Calculator <-> Dark 50-Car Catalog)
    document.querySelectorAll('#mainViewTabs .view-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
      if (state.activeView !== 'main') {
        e.preventDefault();
        switchView('main');
      }
    });

    document.querySelectorAll('.site-nav .nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.dataset.nav;
        if (state.activeView !== 'main') {
          e.preventDefault();
          switchView('main', { keepScroll: true, anchor: targetId });
          requestAnimationFrame(() => {
            document.getElementById(targetId)?.scrollIntoView({
              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
              block: 'start'
            });
          });
        }
      });
    });

    document.getElementById('openCatalogTabBtn')?.addEventListener('click', () => switchView('catalog'));
    document.getElementById('backToCalcFooterBtn')?.addEventListener('click', () => switchView('main'));

    // Dark Catalog body chips, preferential toggle, sort & reset
    document.querySelectorAll('#catBodyFilter .body-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catBody = btn.dataset.body;
        document.querySelectorAll('#catBodyFilter .body-chip').forEach((x) => x.classList.toggle('is-active', x === btn));
        renderCatalog();
      });
    });

    document.getElementById('catOnlyPref')?.addEventListener('change', (e) => {
      state.catOnlyPref = e.target.checked;
      renderCatalog();
    });

    document.getElementById('catSort')?.addEventListener('change', (e) => {
      state.catSort = e.target.value;
      renderCatalog();
    });

    // Extended parameters & options toggle
    const extBtn = document.getElementById('catExtToggleBtn');
    const extPanel = document.getElementById('catExtendedPanel');
    extBtn?.addEventListener('click', () => {
      state.catExtOpen = !state.catExtOpen;
      extBtn.setAttribute('aria-expanded', String(state.catExtOpen));
      extBtn.classList.toggle('is-open', state.catExtOpen);
      if (extPanel) extPanel.hidden = !state.catExtOpen;
    });

    document.getElementById('catDrive')?.addEventListener('change', (e) => {
      state.catDrive = e.target.value;
      renderCatalog(true);
    });
    document.getElementById('catTrans')?.addEventListener('change', (e) => {
      state.catTrans = e.target.value;
      renderCatalog(true);
    });
    document.getElementById('catMaxBudget')?.addEventListener('change', (e) => {
      state.catMaxBudget = Number(e.target.value) || 0;
      renderCatalog(true);
    });
    document.getElementById('catFuel')?.addEventListener('change', (e) => {
      state.catFuel = e.target.value;
      renderCatalog(true);
    });

    document.querySelectorAll('#catOptionsStrip .opt-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.dataset.opt;
        if (state.catOptions.has(key)) state.catOptions.delete(key);
        else state.catOptions.add(key);
        chip.classList.toggle('is-active', state.catOptions.has(key));
        renderCatalog(true);
      });
    });

    document.getElementById('catFavOnlyBtn')?.addEventListener('click', (e) => {
      state.catFavOnly = !state.catFavOnly;
      e.currentTarget.setAttribute('aria-pressed', String(state.catFavOnly));
      e.currentTarget.classList.toggle('is-open', state.catFavOnly);
      renderCatalog(true);
    });

    document.getElementById('catMinBudget')?.addEventListener('input', (e) => {
      state.catMinBudget = Number(e.target.value) || 0;
      renderCatalog(true);
    });
    document.getElementById('catMaxMileage')?.addEventListener('change', (e) => {
      state.catMaxMileage = Number(e.target.value) || 0;
      renderCatalog(true);
    });
    document.getElementById('catAgeFilter')?.addEventListener('change', (e) => {
      state.catAge = e.target.value;
      renderCatalog(true);
    });
    document.getElementById('catSourceFilter')?.addEventListener('change', (e) => {
      state.catSource = e.target.value;
      renderCatalog(true);
    });

    const resetExtended = () => {
      state.catDrive = 'all';
      state.catTrans = 'all';
      state.catMinBudget = 0;
      state.catMaxBudget = 0;
      state.catMaxMileage = 0;
      state.catAge = 'all';
      state.catSource = 'all';
      state.catFuel = 'all';
      state.catFavOnly = false;
      state.catOptions.clear();
      const d = document.getElementById('catDrive'); if (d) d.value = 'all';
      const t = document.getElementById('catTrans'); if (t) t.value = 'all';
      const minB = document.getElementById('catMinBudget'); if (minB) minB.value = '';
      const b = document.getElementById('catMaxBudget'); if (b) b.value = '0';
      const mil = document.getElementById('catMaxMileage'); if (mil) mil.value = '0';
      const ageEl = document.getElementById('catAgeFilter'); if (ageEl) ageEl.value = 'all';
      const srcEl = document.getElementById('catSourceFilter'); if (srcEl) srcEl.value = 'all';
      const f = document.getElementById('catFuel'); if (f) f.value = 'all';
      const favBtn = document.getElementById('catFavOnlyBtn');
      if (favBtn) { favBtn.classList.remove('is-open'); favBtn.setAttribute('aria-pressed', 'false'); }
      document.querySelectorAll('#catOptionsStrip .opt-chip').forEach((c) => c.classList.remove('is-active'));
    };

    document.getElementById('catClearExtBtn')?.addEventListener('click', () => {
      resetExtended();
      renderCatalog(true);
    });

    document.getElementById('catalogMoreBtn')?.addEventListener('click', async () => {
      state.catVisibleCount += 12;
      if (state.catVisibleCount > getCatalogPool().length - 6) {
        await loadNextLiveFeedPage();
      }
      renderCatalog(false);
    });

    document.getElementById('resetCatFiltersBtn')?.addEventListener('click', () => {
      state.catFilter = 'all';
      state.catBody = 'all';
      state.catOnlyPref = false;
      state.catQuery = '';
      state.catSort = 'priority';
      resetExtended();
      document.getElementById('catSearch').value = '';
      document.getElementById('catOnlyPref').checked = false;
      document.getElementById('catSort').value = 'priority';
      document.querySelectorAll('#catFilterSeg .seg-btn').forEach((x) => x.classList.toggle('is-active', x.dataset.cat === 'all'));
      document.querySelectorAll('#catBodyFilter .body-chip').forEach((x) => x.classList.toggle('is-active', x.dataset.body === 'all'));
      updateSegThumb('catFilterSeg');
      renderCatalog(true);
    });

    document.querySelectorAll('#catFilterSeg .seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.catFilter = b.dataset.cat;
        document.querySelectorAll('#catFilterSeg .seg-btn').forEach((x) => x.classList.toggle('is-active', x === b));
        updateSegThumb('catFilterSeg');
        renderCatalog();
      });
    });

    document.getElementById('catSearch').addEventListener('input', (e) => {
      state.catQuery = e.target.value;
      renderCatalog();
    });

    // Power unit toggle (preserves exact numeric conversion)
    document.getElementById('powerUnit').addEventListener('change', (e) => {
      const el = document.getElementById('powerVal');
      const cur = Number(el.value) || 150;
      if (e.target.value === 'kw') el.value = (cur * KW_PER_HP).toFixed(2);
      else el.value = Math.round(cur / KW_PER_HP);
      calculate();
    });

    // Sync RF Market Price between inline advanced panel & drawer
    const rfMain = document.getElementById('rfMarketPrice');
    const rfDrawer = document.getElementById('drawerRfMarketPrice');
    rfMain.addEventListener('input', () => {
      rfDrawer.value = rfMain.value;
      calculate();
    });
    rfDrawer.addEventListener('input', () => {
      rfMain.value = rfDrawer.value;
      calculate();
    });

    ['carPrice', 'currency', 'engineCc', 'powerVal', 'elecKw', 'includeExtras', 'bankSpreadPct', 'costDelivery', 'costBroker', 'costCommission'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        state.activePresetId = null;
        renderPresets();
        calculate();
      });
      el.addEventListener('change', calculate);
    });

    // Advanced parameters accordion (interruptible CSS transition)
    const advBtn = document.getElementById('advancedToggleBtn');
    const advPanel = document.getElementById('advancedPanel');
    advBtn.addEventListener('click', () => {
      state.advancedOpen = !state.advancedOpen;
      advBtn.setAttribute('aria-expanded', String(state.advancedOpen));
      advPanel.setAttribute('aria-hidden', String(!state.advancedOpen));
      advPanel.classList.toggle('is-open', state.advancedOpen);
      if (state.advancedOpen) {
        updateSegThumb('fuelSeg');
        updateSegThumb('purposeSeg');
      }
    });

    // Hero arrows
    document.getElementById('heroPrevBtn').addEventListener('click', () => stepHeroCar(-1));
    document.getElementById('heroNextBtn').addEventListener('click', () => stepHeroCar(1));

    // Drawer open / close
    document.getElementById('openBreakdownBtn').addEventListener('click', (e) => openDrawer(e.currentTarget));
    document.getElementById('heroOpenBreakdownBtn').addEventListener('click', (e) => openDrawer(e.currentTarget));
    document.getElementById('drawerCloseBtn').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.drawerOpen) {
        closeDrawer();
      }
    });

    // Refresh CBR rates
    document.getElementById('refreshRatesBtn').addEventListener('click', () => fetchCbrRates(true));

    // Copy breakdown
    document.getElementById('copyBtn').addEventListener('click', () => {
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
    });

    // Share calculation link (encodes exact inputs into query string)
    const shareBtn = document.getElementById('shareCalcBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        if (!lastCalc) return;
        const params = new URLSearchParams({
          country: state.country,
          price: String(document.getElementById('carPrice').value || ''),
          cur: String(document.getElementById('currency').value || 'CNY'),
          age: state.age,
          fuel: state.fuel,
          cc: String(document.getElementById('engineCc').value || ''),
          power: String(document.getElementById('powerVal').value || ''),
          unit: String(document.getElementById('powerUnit').value || 'kw'),
          elecKw: String(document.getElementById('elecKw').value || '0'),
          purpose: state.purpose,
          rf: String(document.getElementById('rfMarketPrice').value || '')
        });
        if (state.customLabel) params.set('name', state.customLabel);
        const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
        navigator.clipboard?.writeText(url).then(() => {
          showToast('Ссылка на расчёт скопирована — можно кидать в чат');
        }).catch(() => showToast('Не удалось скопировать ссылку'));
      });
    }

    // Save to comparison
    document.getElementById('saveHistoryBtn').addEventListener('click', saveCurrentToHistory);
    document.getElementById('quickSaveBtn').addEventListener('click', saveCurrentToHistory);

    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      history = [];
      try { localStorage.removeItem('customs2026_hist'); } catch (e) {}
      renderHistory();
    });
  }

  function applyUrlParamsIfPresent() {
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has('country') && !sp.has('kw') && !sp.has('power') && !sp.has('price')) return false;
    const country = (sp.get('country') || 'cn').toLowerCase();
    const validCountry = COUNTRY_PRESETS[country] ? country : 'cn';
    const cp = COUNTRY_PRESETS[validCountry];
    const fuelRaw = sp.get('fuel') || 'ice';
    const fuelMap = { parallel_hybrid: 'parallel', series_hybrid: 'series', ice: 'ice', parallel: 'parallel', series: 'series', ev: 'ev' };
    const fuel = fuelMap[fuelRaw] || 'ice';
    const ageRaw = sp.get('age') || 'mid';
    const ageMap = { under3: 'new', '3to5': 'mid', over5: 'old', new: 'new', mid: 'mid', old: 'old' };
    const age = ageMap[ageRaw] || 'mid';
    const power = Number(sp.get('power') || sp.get('kw')) || 114;
    const unit = sp.get('unit') || (sp.has('kw') ? 'kw' : 'hp');
    const cc = sp.has('cc') ? Number(sp.get('cc')) : 1998;
    const price = Number(sp.get('price')) || (validCountry === 'kr' ? 18500000 : validCountry === 'jp' ? 1850000 : 118000);
    const cur = sp.get('cur') || cp.cur;
    const elecKw = Number(sp.get('elecKw')) || 0;
    const rfPrice = sp.get('rf') ? Number(sp.get('rf')) : '';
    const name = sp.get('name') || 'Расчёт по ссылке';

    loadVehicleIntoCalc(
      { country: validCountry, price, cur, age, fuel, cc, power, unit, elecKw, rfPrice, purpose: sp.get('purpose') || 'personal', name },
      { fallbackVisualCountry: validCountry }
    );
    return true;
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  renderRates();
  bindEvents();
  initDrawerGestures();
  initHeroSwipe();
  const loadedFromUrl = applyUrlParamsIfPresent();
  if (!loadedFromUrl) {
    loadVehicleIntoCalc(CAR_PRESETS[0]); // Default: Mazda CX-5 2.0 (exact same default as original!)
  }
  updateSegThumb('catFilterSeg');
  renderCatalog(true);
  initCatalogInfiniteScroll();
  initStaticFeed();
  renderHistory();
  initScrollCinema();
  fetchCbrRates(false);

  if (window.location.hash === '#catalog') {
    switchView('catalog', { skipHash: true });
  }
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#catalog' && state.activeView !== 'catalog') {
      switchView('catalog', { skipHash: true });
    } else if (window.location.hash !== '#catalog' && state.activeView === 'catalog') {
      switchView('main', { skipHash: true });
    }
  });

  // Public bridge for modular features.js (reverse calc, VIN auditor, lot modal, compare table, tax)
  window.TAMOZHNYA_APP = {
    state,
    rates,
    COUNTRY_PRESETS,
    OPTION_LABELS,
    AGE_LABELS,
    BODY_LABELS,
    FUEL_LABELS,
    CAR_PRESETS,
    computeVehicleEstimate,
    loadVehicleIntoCalc,
    calculate,
    switchView,
    renderCatalog,
    showToast,
    rub,
    rubCompact,
    getLastCalc: () => lastCalc,
    getCatalogEntries: buildEnrichedCatalogEntries,
    getCompareSlugs: () => [...compareSlugs],
    getCompareEntries: () => {
      const all = buildEnrichedCatalogEntries();
      return compareSlugs.map((slug) => all.find((x) => x.item.slug === slug)).filter(Boolean);
    },
    isFav: (slug) => favSlugs.has(slug),
    toggleFav: (slug) => {
      if (favSlugs.has(slug)) favSlugs.delete(slug);
      else favSlugs.add(slug);
      persistFavsAndCompare();
      renderCatalog(false);
    },
    toggleCompare,
    clearCompare
  };

  if (loadedFromUrl || window.location.hash === '#catalog' || new URLSearchParams(window.location.search).get('skipIntro') === '1') {
    const ov = document.getElementById('introOverlay');
    if (ov) ov.classList.add('is-done');
  } else {
    runWelcomeIntro();
  }
})();
