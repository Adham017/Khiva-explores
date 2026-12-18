/*
 * MONUMENT DATA — all texts for the website, the stands and the QR codes.
 *
 * Each monument has:
 *   id         – short unique name (letters and dashes only)
 *   mapNumber  – the number shown on the map and on the stand
 *   names      – the name in Uzbek (Latin), Russian and English
 *   text       – 2–3 short sentences in each language (keep under ~300 characters,
 *                so it fits on a stand and inside a QR code)
 *   built      – when it was built, in each language (or null if unknown)
 *   map        – position of the marker on the schematic map (inside the walls: x 100–380, y 60–520)
 *
 * Uzbek uses Latin letters. For oʻ and gʻ we use the sign ʻ, and ʼ for the tutuq belgisi.
 */
window.MONUMENTS = [
  {
    id: "ota-darvoza",
    mapNumber: 1,
    names: {
      uz: "Ota darvoza",
      ru: "Ота-Дарваза (Западные ворота)",
      en: "Ota Darvoza (West Gate)"
    },
    text: {
      uz: "Ota darvoza — Ichan qalʼaning gʻarbiy va asosiy kirish darvozasi. Ichan qalʼa — Xivaning devor bilan oʻralgan ichki shahri. U 1990-yildan beri YUNESKO Jahon merosi roʻyxatida.",
      ru: "Ота-Дарваза — западные и главные ворота Ичан-Калы. Ичан-Кала — внутренний город Хивы, окружённый стеной. С 1990 года она входит в список Всемирного наследия ЮНЕСКО.",
      en: "Ota Darvoza is the West Gate and the main entrance to Ichan Kala. Ichan Kala is the walled inner city of Khiva. It has been a UNESCO World Heritage Site since 1990."
    },
    built: null,
    map: { x: 128, y: 270 }
  },
  {
    id: "kalta-minor",
    mapNumber: 2,
    names: {
      uz: "Kalta minor minorasi",
      ru: "Минарет Кальта-Минар",
      en: "Kalta Minor Minaret"
    },
    text: {
      uz: "Bu minorani Muhammad Aminxon 1850-yillarda qura boshlagan, lekin u tugallanmagan. Balandligi taxminan 29 m. Minora feruza rangli sirlangan koshinlar bilan qoplangan.",
      ru: "Этот минарет начал строить Мухаммад Амин-хан в 1850-х годах, но его так и не достроили. Высота — около 29 м. Он покрыт бирюзовой глазурованной плиткой.",
      en: "Muhammad Amin Khan started this minaret in the 1850s, but it was never finished. It is about 29 m tall. It is covered in turquoise glazed tiles."
    },
    built: { uz: "1850-yillar (tugallanmagan)", ru: "1850-е годы (не достроен)", en: "1850s (never finished)" },
    map: { x: 200, y: 312 }
  },
  {
    id: "muhammad-amin-khan-madrasa",
    mapNumber: 3,
    names: {
      uz: "Muhammad Aminxon madrasasi",
      ru: "Медресе Мухаммад Амин-хана",
      en: "Muhammad Amin Khan Madrasa"
    },
    text: {
      uz: "Bu madrasa 1851–1854-yillarda qurilgan. U Xivadagi eng katta madrasa. Bugun bu yerda mehmonxona joylashgan.",
      ru: "Это медресе построено в 1851–1854 годах. Это самое большое медресе в Хиве. Сегодня здесь находится гостиница.",
      en: "This madrasa was built in 1851–1854. It is the largest madrasa in Khiva. Today it is a hotel."
    },
    built: { uz: "1851–1854", ru: "1851–1854", en: "1851–1854" },
    map: { x: 150, y: 332 }
  },
  {
    id: "kunya-ark",
    mapNumber: 4,
    names: {
      uz: "Koʻhna Ark",
      ru: "Куня-Арк",
      en: "Kunya Ark"
    },
    text: {
      uz: "Koʻhna Ark — Xivaning eski qalʼasi. XVII asrda bu yer Xiva xonlarining qarorgohi boʻlgan. Ichida taxt zali va shahar koʻrinadigan kuzatuv minorasi bor.",
      ru: "Куня-Арк — старая крепость Хивы. В XVII веке здесь жили хивинские ханы. Внутри есть тронный зал и дозорная башня с видом на город.",
      en: "Kunya Ark is the old fortress of Khiva. In the 17th century it was the home of the Khiva khans. Inside there is a throne room and a watchtower with a view over the city."
    },
    built: { uz: "XVII asr", ru: "XVII век", en: "17th century" },
    map: { x: 152, y: 205 }
  },
  {
    id: "juma-mosque",
    mapNumber: 5,
    names: {
      uz: "Juma masjidi",
      ru: "Джума-мечеть",
      en: "Juma Mosque"
    },
    text: {
      uz: "Bu qadimiy juma masjidi. Uning katta zalida 200 dan ortiq oʻymakor yogʻoch ustun bor. Masjid XVIII asr oxirida qayta qurilgan.",
      ru: "Это старая пятничная мечеть. В её большом зале более 200 резных деревянных колонн. Мечеть перестроили в конце XVIII века.",
      en: "This is an old Friday mosque. Its large hall has more than 200 carved wooden columns. The mosque was rebuilt in the late 18th century."
    },
    built: { uz: "XVIII asr oxirida qayta qurilgan", ru: "Перестроена в конце XVIII века", en: "Rebuilt in the late 18th century" },
    map: { x: 255, y: 238 }
  },
  {
    id: "pahlavon-mahmud-mausoleum",
    mapNumber: 6,
    names: {
      uz: "Pahlavon Mahmud maqbarasi",
      ru: "Мавзолей Пахлавана Махмуда",
      en: "Pahlavon Mahmud Mausoleum"
    },
    text: {
      uz: "Bu yerda Pahlavon Mahmud dafn etilgan (1325-yilda vafot etgan). U shoir, polvon va Xivaning homiy avliyosi boʻlgan. Maqbara koʻk koshinli gumbazi bilan mashhur.",
      ru: "Здесь похоронен Пахлаван Махмуд (умер в 1325 году). Он был поэтом, борцом и святым покровителем Хивы. Мавзолей известен голубым куполом из плитки.",
      en: "This is the tomb of Pahlavon Mahmud, who died in 1325. He was a poet, a wrestler and the patron saint of Khiva. The building is known for its blue tiled dome."
    },
    built: null,
    map: { x: 220, y: 410 }
  },
  {
    id: "islam-khoja",
    mapNumber: 7,
    names: {
      uz: "Islomxoʻja minorasi va madrasasi",
      ru: "Минарет и медресе Ислам-Ходжи",
      en: "Islam Khoja Minaret and Madrasa"
    },
    text: {
      uz: "Minora va madrasa 1908–1910-yillarda qurilgan. Bu minora Xivadagi eng baland minora. Uning balandligi taxminan 57 m.",
      ru: "Минарет и медресе построены в 1908–1910 годах. Это самый высокий минарет Хивы. Его высота — около 57 м.",
      en: "The minaret and madrasa were built in 1908–1910. The minaret is the tallest in Khiva. It is about 57 m tall."
    },
    built: { uz: "1908–1910", ru: "1908–1910", en: "1908–1910" },
    map: { x: 278, y: 362 }
  },
  {
    id: "tosh-hovli-palace",
    mapNumber: 8,
    names: {
      uz: "Toshhovli saroyi",
      ru: "Дворец Таш-Хаули",
      en: "Tosh Hovli Palace"
    },
    text: {
      uz: "Bu saroyni Olloqulixon 1830–1838-yillarda qurdirgan. Saroy haram hovlisi bilan mashhur. Hovlida koʻk koshinlar va oʻymakor yogʻoch ustunlar bor.",
      ru: "Этот дворец построил Аллакули-хан в 1830–1838 годах. Он знаменит двором гарема. Там голубая плитка и резные деревянные колонны.",
      en: "Allakuli Khan built this palace in 1830–1838. It is famous for its harem courtyard. The courtyard has blue tiles and carved wooden columns."
    },
    built: { uz: "1830–1838", ru: "1830–1838", en: "1830–1838" },
    map: { x: 322, y: 222 }
  }
];
