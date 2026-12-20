// İnterfeys mətnləri (düymələr, başlıqlar, səhifə mətnləri) hər iki dildə.
// Hər açar hər iki dildə olmalıdır: TypeScript rusca versiyanı azərbaycancaya görə yoxlayır.

// Azərbaycanca sıra şəkilçisi: 1-ci, 3-cü, 6-cı, 9-cu
function azOrdinal(n: number) {
  const last = n % 10;
  const tens = n % 100;
  const suffix =
    tens === 10 || tens === 30 ? "-cu"
    : tens === 20 || tens === 50 || tens === 70 || tens === 80 ? "-ci"
    : tens === 40 || tens === 60 || tens === 90 ? "-cı"
    : [1, 2, 5, 7, 8].includes(last) ? "-ci"
    : [3, 4].includes(last) ? "-cü"
    : last === 6 ? "-cı"
    : "-cu";
  return `${n}${suffix}`;
}

const azUi = {
  skip: "Məzmuna keç",
  homeLabel: "Əsas səhifə",
  homeAria: "Karnegi Klub, əsas səhifə",
  menuOpen: "Menyunu aç",
  menuClose: "Menyunu bağla",
  mainMenu: "Əsas menyu",
  submenu: (label: string) => `${label} alt menyusu`,
  language: "Dil",
  crumbs: "Səhifə yolu",
  close: "Bağla",

  meta: {
    title: "Natiqlik, diksiya və nitq kursları Bakıda — Karnegi Klub",
    keywords: [
      "natiqlik kursu", "diksiya kursu", "nitq kursu", "natiqlik təlimi", "diksiya təlimi", "nitq mədəniyyəti", "xarizmatik natiq",
      "şəxsi inkişaf kursları", "şəxsi inkişaf təlimləri", "fərdi inkişaf", "ritorika", "təlim mərkəzi", "treninq", "trening",
      "Bakıda natiqlik kursu", "Bakıda diksiya kursu", "Bakıda nitq kursu", "Bakıda təlimlər", "Azərbaycanda təlimlər",
      "natiqlik kursu qiyməti", "diksiya kursu qiyməti", "sertifikatlı təlimlər", "korporativ təlim", "Karnegi Klub",
    ],
    locale: "az_AZ",
  },

  footer: {
    note: "Bakıda natiqlik, diksiya, nitq və şəxsi inkişaf təlimləri. 2011-ci ildən.",
    programs: "Təlimlər",
    pages: "Səhifələr",
    contact: "Əlaqə",
    corporate: "Korporativ təlimlər",
  },

  home: {
    eyebrow: (year: number) => `Natiqlik və şəxsi inkişaf təlimləri · ${year}-ci ildən`,
    title1: "Danış ki,",
    title2: "eşitsinlər.",
    lead: "Karnegi Klub insanlara auditoriya qarşısında sərbəst danışmağı, inamla ünsiyyət qurmağı və öz potensialını üzə çıxarmağı öyrədir.",
    apply: "Təlimə yazıl",
    programs: "Təlimlərə bax",
    question: "Sualınız var?",
    trainerRole: "Təlimçi, NLP-Master",
    badge: "praktika",
    quote: "Qorxularımızın nə qədər boş olduğunu burada öyrəndik.",
    quoteBy: "Səməndər Səfərli, məzun",
    programsTitle: "Təlimlər",
    allPrograms: "Bütün təlimlər",
    trainerKicker: "Təlimçi",
    trainerNumsNote: "Təlimçinin karyerası boyu",
    about: "Haqqımızda",
    reviewsTitle: "Məzunlar nə deyir",
    allReviews: "Bütün fikirlər",
    // Axtarış sistemləri üçün mətn bloku və tez-tez verilən suallar (ana səhifənin sonunda)
    seoTitle: "Bakıda natiqlik, diksiya və nitq kursları",
    seoText: (programs: string) => [
      "Karnegi Klub 2011-ci ildən Bakıda fəaliyyət göstərən təlim mərkəzidir. Natiqlik kursu, nitq kursu və şəxsi inkişaf təlimləri ilə insanlara auditoriya qarşısında sərbəst və inamla danışmağı öyrədirik.",
      "“Xarizmatik Natiq” treninqində ritorikanın əsasları, diksiya, nitqin sürəti və pauzalar, duruş, jestlər və göz kontaktı üzərində işləyirik. Təlimin 80 faizi təcrübədir: hər iştirakçı çıxış edir və rəy alır. Bütün açıq təlimlər sertifikatla bitir. Nitq mədəniyyəti və fərdi inkişaf burada nəzəriyyə yox, vərdişə çevrilir.",
      `Şəxsi inkişaf kurslarımız: ${programs}. Şirkətlər üçün ünsiyyət, təqdimat, satış və motivasiya üzrə korporativ təlimlər keçiririk.`,
    ],
    faqTitle: "Tez-tez verilən suallar",
    faq: (address: string) => [
      {
        q: "Natiqlik və diksiya kursunun qiyməti nə qədərdir?",
        a: "Qiymət təlimə və formata (qrup, fərdi və ya korporativ) görə dəyişir. Müraciət edin, komandamız sizə zəng edib dəqiq məbləği və yaxın qrupun başlama tarixini deyəcək.",
      },
      {
        q: "Diksiya kursu varmı?",
        a: "Diksiya, nitqin sürəti, pauzalar və səs üzərində iş “Xarizmatik Natiq” təliminin əsas hissəsidir. Fərdi formatda da öyrənmək mümkündür.",
      },
      {
        q: "Təlim sonunda sertifikat verilir?",
        a: "Bəli. Bütün açıq təlimlərimiz sertifikatla bitir: təlimi tamamlayan hər iştirakçı Karnegi Klubun sertifikatını alır.",
      },
      {
        q: "Natiqlik kursu kimlər üçündür?",
        a: "Auditoriya qarşısında həyəcanlanan, nitqini və ünsiyyətini gücləndirmək istəyən hər kəs üçün: tələbələr, rəhbərlər, satış mütəxəssisləri, müəllimlər və sahibkarlar.",
      },
      {
        q: "Təlimlər harada keçirilir?",
        a: `Bakıda, ofisimizdə: ${address}.`,
      },
    ],
  },

  blocks: {
    groupAndPersonal: "Qrup və fərdi",
    clientsTitle: "Müştərilərimiz",
    trustTitle: "Bizə etibar edənlər",
    clientsLead: "Təlimlərimizdən faydalanan şirkət və təşkilatlar.",
    clientLogo: "Müştəri loqosu",
    watchVideo: "Video rəyə bax",
    ctaTitle: "Növbəti qrupa yazılın",
    ctaText: "Təlim cədvəli və qiymət barədə sizə zəng edək.",
    ctaButton: "Müraciət et",
  },

  form: {
    name: "Ad və soyad",
    phone: "Telefon",
    program: "Təlim",
    choose: "Seçin",
    corporate: "Korporativ təlim",
    submit: "Müraciət göndər",
    doneTitle: "Müraciətiniz qəbul edildi",
    doneText: "Komandamız qısa zamanda sizinlə əlaqə saxlayacaq.",
    error: "Göndərmək alınmadı. Bir az sonra yenidən cəhd edin və ya WhatsApp-a yazın.",
  },

  video: { play: "Videonu davam etdir", pause: "Videonu dayandır", soundOn: "Səsi aç", soundOff: "Səsi bağla" },
  stories: { label: "Story-lər", prev: "Əvvəlki", next: "Növbəti" },

  events: {
    upcoming: "Yaxınlaşan tədbirlər",
    hide: "Tədbir kartlarını gizlət",
    reopen: "Tədbirlər",
    date: "Tarix",
    time: "Saat",
    place: "Məkan",
    poster: (title: string) => `${title} afişası`,
    more: "Ətraflı",
  },

  promo: { aria: "Endirim", word: "endirim" },
  privacy: { link: "Məxfilik siyasəti", consent: "Göndərməklə", consentLink: "məxfilik siyasəti ilə razılaşırsınız" },
  whatsapp: "WhatsApp ilə yazın",
  trial: { firstName: "Ad", lastName: "Soyad", phone: "Telefon", doneTitle: "Qeydiyyatınız alındı!" },

  pages: {
    programs: {
      title: "Təlimlər",
      lead: "Açıq qruplarda, fərdi və korporativ formatda keçirilir. Təlimin 80 faizi təcrübədir: hər iştirakçı dəfələrlə çıxış edir.",
      meta: "Bakıda sertifikatlı natiqlik, nitq və şəxsi inkişaf təlimləri: Xarizmatik Natiq, Beyin Xəritəsi, İdeyalar Generatoru, Time Management, Effektiv Satış, Stressin idarə edilməsi.",
      also: "Həmçinin",
      practiceTitle: "Təlimdə çox danışırsınız. Biz isə az.",
      ratioAria: "Təlimin 80 faizi təcrübə, 20 faizi nəzəriyyədir",
      practice: "təcrübə",
      theory: "nəzəriyyə",
      practiceText:
        "İştirakçılar bütün qrup önündə, cütlükdə, üçlükdə və kiçik qruplarda çıxış edir. Nəzəriyyə yalnız bacarığı göstərmək və nəticəni müzakirə etmək üçündür.",
    },
    program: {
      metaTitle: (title: string) => `${title} təlimi Bakıda`,
      forWhom: "Kimlər üçündür",
      gains: "Nə qazanacaqsınız",
      outline: "Proqram",
      lesson: (n: number) => `${azOrdinal(n)} dərs`,
      applyTitle: (title: string) => `“${title}” təliminə yazılın`,
      applyText: "Növbəti qrupun tarixi və qiyməti barədə sizə zəng edək.",
    },
    corporate: {
      title: "Korporativ təlimlər",
      lead: "Ünsiyyət və təqdimat bacarıqları, effektiv və psixoloji satış, motivasiya və komanda ruhu. Proqramı şirkətinizin ehtiyacına görə qururuq.",
      meta: "Bakıda şirkətlər üçün korporativ treninqlər: ünsiyyət, təqdimat, natiqlik, satış və motivasiya. Proqram komandanızın ehtiyacına görə qurulur.",
      applyTitle: "Korporativ təklif alın",
      applyText: "Komandanız və məqsədiniz barədə qısaca yazın, sizə uyğun proqram təklif edək.",
    },
    events: {
      title: "Tədbirlər",
      lead: "Forumlar, masterklasslar, efirlər və açıq görüşlər.",
      meta: "Karnegi Klubun açıq tədbirləri, masterklassları və forumları.",
      emptyTitle: "Hazırda planlaşdırılmış tədbir yoxdur",
      emptyText: "Yeni tədbirləri əvvəlcə Instagram səhifəmizdə elan edirik. Növbəti qrupa yazılmaq üçün bizimlə əlaqə saxlayın.",
      follow: "Instagram-da izlə",
      contact: "Əlaqə",
    },
    gallery: {
      title: "Qalereya",
      lead: "Təlimlərdən, masterklasslardan və forumlardan anlar.",
      meta: "Karnegi Klubun təlim, masterklass və forumlarından şəkillər.",
    },
    video: {
      title: "VideoBloq",
      lead: "Natiqlik və ünsiyyət haqqında qısa video dərslər YouTube kanalımızdadır.",
      meta: "Natiqlik, ünsiyyət və şəxsi inkişaf haqqında pulsuz video dərslər.",
      follow: "Bizi YouTube-da izləyin",
      followText: "Kanala abunə olun, yeni videolardan vaxtında xəbərdar olun.",
      channel: "Kanala keç",
    },
    about: {
      title: "Haqqımızda",
      lead: "2011-ci ildən natiqlik, ünsiyyət və şəxsi inkişaf təlimləri.",
      meta: "Karnegi Klub Treninq Mərkəzi: 2011-ci ildən Bakıda natiqlik və şəxsi inkişaf təlimləri. Təsisçi və təlimçi Dr. Nəcəf Allahverdiyev.",
      stageAlt: "səhnədə çıxış edir",
    },
    reviews: {
      metaTitle: "Təlim haqda fikirlər",
      title: "Məzunlar nə deyir",
      lead: "Təlimlərimizdə iştirak edənlərin fikirləri.",
      meta: "Karnegi Klub məzunlarının “Xarizmatik Natiq” və digər təlimlər haqqında fikirləri.",
    },
    contact: {
      title: "Əlaqə",
      lead: "Zəng edin, yazın və ya ofisimizə gəlin.",
      meta: "Karnegi Klub: Bakı ş., Murtuza Muxtarov küç. 53. Telefon: +994 55 444 14 00.",
      phone: "Telefon",
      email: "E-poçt",
      address: "Ünvan",
      mapTitle: "Karnegi Klubun xəritədə yeri",
      applyTitle: "Müraciət göndərin",
      applyText: "Formu doldurun, təlim cədvəli və qiymət barədə sizə zəng edək.",
    },
    notFound: {
      title: "Səhifə tapılmadı",
      text: "Axtardığınız səhifə silinib və ya ünvan səhvdir.",
      back: "Əsas səhifəyə qayıt",
    },
  },
};

export type Ui = typeof azUi;

const ruUi: Ui = {
  skip: "Перейти к содержанию",
  homeLabel: "Главная",
  homeAria: "Karnegi Klub, главная страница",
  menuOpen: "Открыть меню",
  menuClose: "Закрыть меню",
  mainMenu: "Главное меню",
  submenu: (label: string) => `Подменю «${label}»`,
  language: "Язык",
  crumbs: "Навигационная цепочка",
  close: "Закрыть",

  meta: {
    title: "Курсы ораторского мастерства и дикции в Баку — Karnegi Klub",
    keywords: [
      "курсы ораторского мастерства", "курсы дикции", "курсы речи", "тренинг публичных выступлений", "культура речи", "риторика",
      "харизматичный оратор", "курсы личностного развития", "тренинги личностного развития", "тренинг-центр", "тренинги в Баку",
      "курсы ораторского мастерства в Баку", "курсы дикции в Баку", "тренинги в Азербайджане", "стоимость курсов ораторского мастерства", "тренинги с сертификатом",
      "корпоративный тренинг", "Karnegi Klub",
    ],
    locale: "ru_RU",
  },

  footer: {
    note: "Курсы ораторского мастерства, дикции, речи и личностного развития в Баку. С 2011 года.",
    programs: "Тренинги",
    pages: "Страницы",
    contact: "Контакты",
    corporate: "Корпоративные тренинги",
  },

  home: {
    eyebrow: (year: number) => `Тренинги ораторского мастерства и личностного развития · с ${year} года`,
    title1: "Говори так,",
    title2: "чтобы слышали.",
    lead: "Karnegi Klub учит свободно выступать перед аудиторией, уверенно общаться и раскрывать свой потенциал.",
    apply: "Записаться на тренинг",
    programs: "Смотреть тренинги",
    question: "Есть вопрос?",
    trainerRole: "Тренер, NLP-мастер",
    badge: "практики",
    quote: "Здесь мы поняли, насколько пусты наши страхи.",
    quoteBy: "Самандар Сафарли, выпускник",
    programsTitle: "Тренинги",
    allPrograms: "Все тренинги",
    trainerKicker: "Тренер",
    trainerNumsNote: "За карьеру тренера",
    about: "О нас",
    reviewsTitle: "Что говорят выпускники",
    allReviews: "Все отзывы",
    seoTitle: "Курсы ораторского мастерства, дикции и речи в Баку",
    seoText: (programs: string) => [
      "Karnegi Klub — тренинг-центр в Баку, работающий с 2011 года. На курсах ораторского мастерства, курсах речи и тренингах личностного развития мы учим свободно и уверенно выступать перед аудиторией.",
      "На тренинге «Харизматичный оратор» работаем над основами риторики, дикцией, темпом речи и паузами, осанкой, жестами и зрительным контактом. 80% тренинга — практика: каждый участник выступает и получает обратную связь. Все открытые тренинги завершаются выдачей сертификата. Культура речи и личностный рост становятся здесь навыком, а не теорией.",
      `Наши курсы личностного развития: ${programs}. Для компаний проводим корпоративные тренинги по общению, презентации, продажам и мотивации.`,
    ],
    faqTitle: "Частые вопросы",
    faq: (address: string) => [
      {
        q: "Сколько стоит курс ораторского мастерства и дикции?",
        a: "Стоимость зависит от тренинга и формата (группа, индивидуально или корпоративно). Оставьте заявку — мы перезвоним и назовём точную сумму и дату старта ближайшей группы.",
      },
      {
        q: "Есть ли курс дикции?",
        a: "Работа над дикцией, темпом речи, паузами и голосом — основная часть тренинга «Харизматичный оратор». Можно заниматься и индивидуально.",
      },
      {
        q: "Выдаётся ли сертификат?",
        a: "Да. Все открытые тренинги завершаются выдачей сертификата: каждый участник, прошедший тренинг, получает сертификат Karnegi Klub.",
      },
      {
        q: "Для кого курс ораторского мастерства?",
        a: "Для всех, кто волнуется перед аудиторией и хочет развить речь и общение: студентов, руководителей, специалистов по продажам, преподавателей и предпринимателей.",
      },
      {
        q: "Где проходят тренинги?",
        a: `В Баку, в нашем офисе: ${address}.`,
      },
    ],
  },

  blocks: {
    groupAndPersonal: "Группа и индивидуально",
    clientsTitle: "Наши клиенты",
    trustTitle: "Нам доверяют",
    clientsLead: "Компании и организации, прошедшие наши тренинги.",
    clientLogo: "Логотип клиента",
    watchVideo: "Смотреть видеоотзыв",
    ctaTitle: "Запишитесь в следующую группу",
    ctaText: "Мы позвоним и расскажем о расписании и стоимости.",
    ctaButton: "Оставить заявку",
  },

  form: {
    name: "Имя и фамилия",
    phone: "Телефон",
    program: "Тренинг",
    choose: "Выберите",
    corporate: "Корпоративный тренинг",
    submit: "Отправить заявку",
    doneTitle: "Ваша заявка принята",
    doneText: "Наша команда скоро свяжется с вами.",
    error: "Не удалось отправить. Попробуйте чуть позже или напишите в WhatsApp.",
  },

  video: { play: "Продолжить видео", pause: "Остановить видео", soundOn: "Включить звук", soundOff: "Выключить звук" },
  stories: { label: "Истории", prev: "Назад", next: "Далее" },

  events: {
    upcoming: "Ближайшие мероприятия",
    hide: "Скрыть карточки мероприятий",
    reopen: "Мероприятия",
    date: "Дата",
    time: "Время",
    place: "Место",
    poster: (title: string) => `Афиша: ${title}`,
    more: "Подробнее",
  },

  promo: { aria: "Скидка", word: "скидка" },
  privacy: { link: "Политика конфиденциальности", consent: "Отправляя форму, вы соглашаетесь с", consentLink: "политикой конфиденциальности" },
  whatsapp: "Написать в WhatsApp",
  trial: { firstName: "Имя", lastName: "Фамилия", phone: "Телефон", doneTitle: "Вы записаны!" },

  pages: {
    programs: {
      title: "Тренинги",
      lead: "Проходят в открытых группах, индивидуально и в корпоративном формате. 80% тренинга — практика: каждый участник выступает много раз.",
      meta: "Курсы ораторского мастерства, речи и личностного развития в Баку с сертификатом: Харизматичный оратор, Карта мышления, Генератор идей, Time Management, Эффективные продажи, Управление стрессом.",
      also: "Также",
      practiceTitle: "На тренинге много говорите вы. А мы — мало.",
      ratioAria: "80% тренинга — практика, 20% — теория",
      practice: "практика",
      theory: "теория",
      practiceText:
        "Участники выступают перед всей группой, в парах, тройках и малых группах. Теория нужна лишь для того, чтобы показать навык и обсудить результат.",
    },
    program: {
      metaTitle: (title: string) => `Тренинг «${title}» в Баку`,
      forWhom: "Для кого",
      gains: "Что вы получите",
      outline: "Программа",
      lesson: (n: number) => `Занятие ${n}`,
      applyTitle: (title: string) => `Запишитесь на тренинг «${title}»`,
      applyText: "Мы позвоним и расскажем о дате и стоимости ближайшей группы.",
    },
    corporate: {
      title: "Корпоративные тренинги",
      lead: "Навыки общения и презентации, эффективные и психологические продажи, мотивация и командный дух. Программу строим под задачи вашей компании.",
      meta: "Корпоративные тренинги в Баку: общение, презентация, ораторское мастерство, продажи и мотивация. Программа строится под задачи вашей команды.",
      applyTitle: "Получите корпоративное предложение",
      applyText: "Коротко расскажите о команде и целях — мы предложим подходящую программу.",
    },
    events: {
      title: "Мероприятия",
      lead: "Форумы, мастер-классы, эфиры и открытые встречи.",
      meta: "Открытые мероприятия, мастер-классы и форумы Karnegi Klub.",
      emptyTitle: "Сейчас запланированных мероприятий нет",
      emptyText: "О новых мероприятиях мы сначала объявляем в Instagram. Чтобы записаться в следующую группу, свяжитесь с нами.",
      follow: "Следить в Instagram",
      contact: "Контакты",
    },
    gallery: {
      title: "Галерея",
      lead: "Моменты с тренингов, мастер-классов и форумов.",
      meta: "Фотографии с тренингов, мастер-классов и форумов Karnegi Klub.",
    },
    video: {
      title: "Видеоблог",
      lead: "Короткие видеоуроки об ораторском искусстве и общении — на нашем YouTube-канале.",
      meta: "Бесплатные видеоуроки об ораторском искусстве, общении и личностном развитии.",
      follow: "Смотрите нас на YouTube",
      followText: "Подпишитесь на канал, чтобы не пропускать новые видео.",
      channel: "Перейти на канал",
    },
    about: {
      title: "О нас",
      lead: "Тренинги ораторского мастерства, общения и личностного развития с 2011 года.",
      meta: "Тренинг-центр Karnegi Klub основан в 2011 году д-ром Наджафом Аллахвердиевым. О центре и тренере.",
      stageAlt: "выступает на сцене",
    },
    reviews: {
      metaTitle: "Отзывы о тренингах",
      title: "Что говорят выпускники",
      lead: "Отзывы участников наших тренингов.",
      meta: "Отзывы выпускников Karnegi Klub о тренинге «Харизматичный оратор» и других.",
    },
    contact: {
      title: "Контакты",
      lead: "Позвоните, напишите или приходите к нам в офис.",
      meta: "Karnegi Klub: г. Баку, ул. Муртуза Мухтарова, 53. Телефон: +994 55 444 14 00.",
      phone: "Телефон",
      email: "E-mail",
      address: "Адрес",
      mapTitle: "Karnegi Klub на карте",
      applyTitle: "Оставьте заявку",
      applyText: "Заполните форму — мы позвоним и расскажем о расписании и стоимости.",
    },
    notFound: {
      title: "Страница не найдена",
      text: "Страница, которую вы ищете, удалена или адрес указан неверно.",
      back: "Вернуться на главную",
    },
  },
};

export const ui = { az: azUi, ru: ruUi };
