/*
 * Site configuration and translations.
 *
 * Everything marked PLACEHOLDER below is NOT real data. Replace it with the
 * store's real details before publishing. The README lists every field.
 * Contact data is rendered into the page by js/main.js, so this is the only
 * file that needs editing for phones, WhatsApp, email, address and hours.
 */
window.JALUZI_CONFIG = {
  // Brand name shown in the header, footer and page title. Taken from the
  // Google Maps listing "Jaluz Store - Жалюзи Шторы". Change here if needed.
  brand: 'Jaluz Store',

  // PLACEHOLDER: real phone numbers. `tel` is the dialable form (no spaces).
  phones: [
    { display: '+994 XX XXX XX XX', tel: '+994XXXXXXXXX' }
  ],

  // PLACEHOLDER: WhatsApp number in international format, digits only.
  // The request form and the WhatsApp buttons open https://wa.me/<number>.
  whatsapp: '994XXXXXXXXX',
  whatsappDisplay: '+994 XX XXX XX XX',

  // PLACEHOLDER: public email. The ".example" domain is reserved and never resolves.
  email: 'info@jaluzstore.example',

  // Street is real (from the Google Maps listing). PLACEHOLDER: house number "XX".
  address: {
    ru: 'Баку, ул. Академика Гасана Алиева, XX',
    az: 'Bakı, Akademik Həsən Əliyev küç., XX'
  },

  // PLACEHOLDER: working hours.
  hours: {
    ru: 'XX:00 - XX:00',
    az: 'XX:00 - XX:00'
  },

  // PLACEHOLDER: social links. Leave an empty string to hide the link.
  socials: {
    instagram: '',
    facebook: '',
    tiktok: ''
  },

  // Map data resolved from https://maps.app.goo.gl/qfjtwduYH9igCAGT6?g_st=ic
  // Place: "Jaluz Store - Жалюзи Шторы", Academician Hasan Aliyev St, Baku.
  map: {
    embedSrc: 'https://maps.google.com/maps?q=Jaluz+Store+-+%D0%96%D0%B0%D0%BB%D1%8E%D0%B7%D0%B8+%D0%A8%D1%82%D0%BE%D1%80%D1%8B,+Academician+Hasan+Aliyev+St,+Baku,+Azerbaijan&output=embed',
    openHref: 'https://maps.app.goo.gl/qfjtwduYH9igCAGT6?g_st=ic'
  },

  // Hero animation tuning knobs (see README).
  hero: {
    slatWidth: 60,          // px, desktop slat width
    slatWidthMobile: 38,    // px, slat width under 640px
    radiusRatio: 0.18,      // opening radius as a share of hero width
    minRadius: 130,         // px, lower bound for the radius
    maxAngleDeg: 80,        // slat rotation when fully open
    easeSpeed: 9,           // higher is snappier
    pointerSmoothing: 11,   // higher makes the opening follow the cursor faster
    idleDelayMs: 3200,      // wait before the auto sweep resumes
    sweepSpeed: 0.5,        // radians per second of the idle sweep
    sweepCycles: 2          // full left-right passes before the hero settles (0 disables the sweep)
  }
};

window.JALUZI_I18N = {
  ru: {
    'meta.title': '{brand}: жалюзи и дарвазы в Баку',
    'meta.desc': 'Жалюзи для окон и дарвазы для гаража, парковки и дома в Баку. Вызовите мастера: он приедет, снимет размеры и установит.',
    'skip': 'Перейти к содержимому',
    'nav.products': 'Каталог',
    'nav.why': 'Как мы работаем',
    'nav.measure': 'Вызвать мастера',
    'nav.contacts': 'Контакты',
    'nav.label': 'Основное меню',
    'menu.open': 'Открыть меню',
    'lang.label': 'Язык',
    'header.call': 'Позвонить',

    'hero.eyebrow': 'Баку · Жалюзи · Дарваза',
    'hero.title': 'Жалюзи и дарвазы, точно под ваш проём',
    'hero.lead': 'Жалюзи для окон, дарвазы для гаража, парковки и дома. Мастер приедет, снимет размеры и установит всё под ключ.',
    'hero.cta.master': 'Вызвать мастера',
    'hero.cta.call': 'Позвонить',
    'hero.cta.wa': 'WhatsApp',
    'hero.fact1': 'Выезд мастера на замер',
    'hero.fact2': 'Точно под ваш проём',
    'hero.fact3': 'Монтаж под ключ',
    'hero.hint.fine': 'Проведите курсором: жалюзи раздвинутся',
    'hero.hint.touch': 'Проведите пальцем по экрану',

    'products.eyebrow': 'Каталог',
    'products.title': 'Что мы делаем',
    'products.lead': 'Стоимость зависит от размера и материала. Покупок на сайте нет: выберите нужное и вызовите мастера.',
    'group.jaluzi': 'Жалюзи для окон',
    'group.darvaza': 'Дарвазы и ворота',
    'card.cta': 'Заказать замер',
    'j.horizontal.t': 'Горизонтальные жалюзи',
    'j.horizontal.d': 'Классика для любого окна. Угол ламелей регулирует свет и приватность.',
    'j.vertical.t': 'Вертикальные жалюзи',
    'j.vertical.d': 'Для больших окон, офисов и дверей на балкон. Легко раздвигаются в сторону.',
    'j.roller.t': 'Рулонные шторы',
    'j.roller.d': 'Ровное полотно в компактном коробе. Подходят для кухни, спальни и детской.',
    'j.zebra.t': 'День-ночь (зебра)',
    'j.zebra.d': 'Полосы плотной и прозрачной ткани. Сдвиньте полосы и выберите нужную степень света.',
    'j.wood.t': 'Деревянные и алюминиевые',
    'j.wood.d': 'Ламели из дерева или алюминия. Прочные, аккуратные, хорошо смотрятся в интерьере.',
    'd.garage.t': 'Секционные гаражные',
    'd.garage.d': 'Панели поднимаются под потолок и не занимают место перед гаражом. С автоматикой или вручную.',
    'd.rollup.t': 'Рольставни',
    'd.rollup.d': 'Ворота и защита проёма в рулон. Компактны и надёжны для гаража, склада и витрины.',
    'd.sliding.t': 'Откатные ворота',
    'd.sliding.d': 'Полотно уезжает вдоль забора. Выручают, когда нет места для распашных створок.',
    'd.swing.t': 'Распашные ворота',
    'd.swing.d': 'Классические створки для двора и дома. Кованые, профнастил и другие варианты.',
    'd.barrier.t': 'Парковочные шлагбаумы',
    'd.barrier.d': 'Автоматические и ручные шлагбаумы для двора, парковки и въезда на территорию.',
    'd.house.t': 'Входные двери и ворота для дома',
    'd.house.d': 'Входные группы и ворота для частного дома. Размер и дизайн подбираем по вашему проёму.',

    'why.eyebrow': 'Почему мы',
    'why.title': 'Спокойно от замера до установки',
    'why.lead': 'Вы звоните один раз. Дальше всё берёт на себя наша команда.',
    'b1.t': 'Замер у вас дома',
    'b1.d': 'Мастер приезжает с рулеткой и образцами, подсказывает по материалам и показывает варианты.',
    'b2.t': 'Точно под размер',
    'b2.d': 'Каждое изделие делаем по вашему проёму, без подгонки и зазоров.',
    'b3.t': 'Понятный расчёт',
    'b3.d': 'После замера называем итоговую стоимость.',
    'b4.t': 'Установка и порядок',
    'b4.d': 'Монтируем сами и убираем за собой. Можно сразу проверить, как всё работает.',
    'steps.title': 'Как это происходит',
    's1.t': 'Вы звоните',
    's1.d': 'Позвоните, напишите в WhatsApp или оставьте заявку на сайте.',
    's2.t': 'Мастер замеряет',
    's2.d': 'Приедет в удобное время, снимет размеры и посоветует решение.',
    's3.t': 'Изготовление',
    's3.d': 'Согласуем модель, цвет и цену, затем изготавливаем изделие.',
    's4.t': 'Установка',
    's4.d': 'Привозим и устанавливаем. Вы проверяете результат и принимаете работу.',

    'measure.eyebrow': 'Вызов мастера',
    'measure.title': 'Вызовите мастера на замер',
    'measure.lead': 'Оставьте контакты, и мы согласуем время визита. Заявка откроется в WhatsApp уже заполненной, вам останется нажать «Отправить».',
    'measure.note': 'Предпочитаете звонок? Мы на связи по телефону.',
    'f.name': 'Ваше имя',
    'f.name.ph': 'Например, Эльчин',
    'f.phone': 'Телефон',
    'f.phone.ph': '+994 50 000 00 00',
    'f.address': 'Адрес или район',
    'f.address.ph': 'Например, Ясамал, ул. Гасана Алиева',
    'f.product': 'Что нужно',
    'f.product.any': 'Пока не знаю, подскажите',
    'f.time': 'Удобное время',
    'f.time.any': 'В любое время',
    'f.time.morning': 'Утром (9:00-12:00)',
    'f.time.day': 'Днём (12:00-17:00)',
    'f.time.evening': 'Вечером (17:00-20:00)',
    'f.note': 'Комментарий',
    'f.note.ph': 'Размеры окна, этаж, пожелания',
    'f.submit': 'Отправить заявку в WhatsApp',
    'f.privacy': 'Данные нигде не сохраняются. Они попадают только в ваше сообщение.',
    'err.name': 'Введите имя',
    'err.phone': 'Введите корректный номер телефона',
    'pending.title': 'Контакты скоро появятся',
    'pending.text': 'Телефон и WhatsApp магазина ещё не указаны, поэтому отправка заявки пока недоступна.',
    'pending.note': 'Контакты уточняются',
    'ok.title': 'Заявка готова',
    'ok.text': 'Мы открыли WhatsApp с готовым сообщением. Нажмите «Отправить», и мы свяжемся с вами.',
    'ok.open': 'Открыть WhatsApp',
    'ok.fallback': 'Не получилось? Свяжитесь другим способом:',
    'ok.call': 'Позвонить',
    'ok.email': 'Написать на email',
    'msg.title': 'Здравствуйте! Хочу вызвать мастера для замера.',
    'msg.name': 'Имя',
    'msg.phone': 'Телефон',
    'msg.address': 'Адрес',
    'msg.product': 'Что нужно',
    'msg.time': 'Удобное время',
    'msg.note': 'Комментарий',
    'msg.subject': 'Заявка на вызов мастера',

    'contacts.eyebrow': 'Контакты',
    'contacts.title': 'Как нас найти',
    'contacts.lead': 'Звоните, пишите или приезжайте в магазин.',
    'c.phone': 'Телефон',
    'c.wa': 'WhatsApp',
    'c.email': 'Email',
    'c.address': 'Адрес',
    'c.hours': 'Часы работы',
    'c.social': 'Соцсети',
    'map.title': 'Карта: магазин {brand}, Баку',
    'map.open': 'Открыть в Google Maps',

    'footer.tag': 'Жалюзи и дарвазы в Баку',
    'footer.rights': 'Все права защищены.',
    'bar.label': 'Быстрые действия',
    'bar.call': 'Звонок',
    'bar.wa': 'WhatsApp',
    'bar.measure': 'Замер'
  },

  az: {
    'meta.title': '{brand}: Bakıda jalüz və darvazalar',
    'meta.desc': 'Pəncərələr üçün jalüzlər, qaraj, parkinq və ev üçün darvazalar. Ustanı çağırın: gəlib ölçü götürəcək və quraşdıracaq.',
    'skip': 'Məzmuna keç',
    'nav.products': 'Kataloq',
    'nav.why': 'Necə işləyirik',
    'nav.measure': 'Usta çağır',
    'nav.contacts': 'Əlaqə',
    'nav.label': 'Əsas menyu',
    'menu.open': 'Menyunu aç',
    'lang.label': 'Dil',
    'header.call': 'Zəng et',

    'hero.eyebrow': 'Bakı · Jalüz · Darvaza',
    'hero.title': 'Pəncərənizə və girişinizə dəqiq uyğun jalüz və darvazalar',
    'hero.lead': 'Pəncərələr üçün jalüzlər, qaraj, parkinq və ev üçün darvazalar. Usta gəlib ölçü götürür və hər şeyi quraşdırır.',
    'hero.cta.master': 'Usta çağır',
    'hero.cta.call': 'Zəng et',
    'hero.cta.wa': 'WhatsApp',
    'hero.fact1': 'Ustanın ölçüyə gəlişi',
    'hero.fact2': 'Sizin ölçüyə uyğun',
    'hero.fact3': 'Quraşdırma daxil',
    'hero.hint.fine': 'Kursoru gəzdirin: jalüzlər aralanacaq',
    'hero.hint.touch': 'Barmağınızı ekranda sürüşdürün',

    'products.eyebrow': 'Kataloq',
    'products.title': 'Nə təklif edirik',
    'products.lead': 'Qiymət ölçüdən və materialdan asılıdır. Saytda satınalma yoxdur: seçin və ustanı çağırın.',
    'group.jaluzi': 'Pəncərə jalüzləri',
    'group.darvaza': 'Darvaza və qapılar',
    'card.cta': 'Ölçü sifariş et',
    'j.horizontal.t': 'Horizontal jalüzlər',
    'j.horizontal.d': 'Hər pəncərə üçün klassik həll. Lamellərin bucağı işığı və məxfiliyi tənzimləyir.',
    'j.vertical.t': 'Vertikal jalüzlər',
    'j.vertical.d': 'Böyük pəncərələr, ofislər və balkon qapıları üçün. Yana asanlıqla çəkilir.',
    'j.roller.t': 'Rulon pərdələr',
    'j.roller.d': 'Yığcam qutuda hamar parça. Mətbəx, yataq otağı və uşaq otağı üçün uyğundur.',
    'j.zebra.t': 'Gün-gecə (zebra)',
    'j.zebra.d': 'Sıx və şəffaf parça zolaqları. Zolaqları sürüşdürüb işığı istədiyiniz kimi tənzimləyin.',
    'j.wood.t': 'Taxta və alüminium',
    'j.wood.d': 'Taxta və ya alüminium lamellər. Davamlı, səliqəli və interyerə yaraşan.',
    'd.garage.t': 'Seksiyalı qaraj qapıları',
    'd.garage.d': 'Panellər tavana qalxır və qarajın qarşısında yer tutmur. Avtomatika ilə və ya əl ilə.',
    'd.rollup.t': 'Rolşturlar',
    'd.rollup.d': 'Rulon şəklində yığılan qapı və qoruyucu. Qaraj, anbar və vitrin üçün yığcam və etibarlı.',
    'd.sliding.t': 'Sürüşən darvazalar',
    'd.sliding.d': 'Darvaza hasar boyunca sürüşür. Açılan darvaza üçün yer olmayanda ən yaxşı seçimdir.',
    'd.swing.t': 'Açılan darvazalar',
    'd.swing.d': 'Həyət və ev üçün klassik qanadlar. Dəmir, profnastil və digər variantlar.',
    'd.barrier.t': 'Parkinq şlaqbaumları',
    'd.barrier.d': 'Həyət, parkinq və ərazi girişi üçün avtomatik və mexaniki şlaqbaumlar.',
    'd.house.t': 'Giriş qapıları və ev darvazaları',
    'd.house.d': 'Fərdi ev üçün giriş qapıları və darvazalar. Ölçü və dizaynı girişinizə görə seçirik.',

    'why.eyebrow': 'Niyə biz',
    'why.title': 'Ölçüdən quraşdırmaya qədər rahat',
    'why.lead': 'Siz bir dəfə zəng edirsiniz. Qalanını komandamız öz üzərinə götürür.',
    'b1.t': 'Ölçü evinizdə',
    'b1.d': 'Usta ölçü alətləri və nümunələrlə gəlir, materiallar barədə məsləhət verir və variantları göstərir.',
    'b2.t': 'Dəqiq ölçüyə uyğun',
    'b2.d': 'Hər məhsulu sizin pəncərə və ya giriş ölçünüzə görə hazırlayırıq, əlavə uyğunlaşdırma və boşluq olmadan.',
    'b3.t': 'Aydın hesablama',
    'b3.d': 'Ölçüdən sonra yekun qiyməti deyirik.',
    'b4.t': 'Quraşdırma və səliqə',
    'b4.d': 'Özümüz quraşdırırıq və işdən sonra ətrafı səliqəyə salırıq. Hər şeyin necə işlədiyini dərhal yoxlaya bilərsiniz.',
    'steps.title': 'Bu necə işləyir',
    's1.t': 'Siz zəng edirsiniz',
    's1.d': 'Zəng edin, WhatsApp-da yazın və ya saytda sorğu buraxın.',
    's2.t': 'Usta ölçü götürür',
    's2.d': 'Sizə uyğun vaxtda gəlir, ölçü götürür və həll təklif edir.',
    's3.t': 'Hazırlanma',
    's3.d': 'Model, rəng və qiyməti razılaşdırırıq, sonra məhsulu hazırlayırıq.',
    's4.t': 'Quraşdırma',
    's4.d': 'Gətirib quraşdırırıq. Nəticəni yoxlayıb işi qəbul edirsiniz.',

    'measure.eyebrow': 'Usta çağırışı',
    'measure.title': 'Ölçü üçün usta çağırın',
    'measure.lead': 'Əlaqə məlumatlarınızı buraxın, gəliş vaxtını razılaşdıraq. Sorğu WhatsApp-da hazır mətnlə açılacaq, sizə yalnız «Göndər» düyməsini basmaq qalır.',
    'measure.note': 'Zəngi üstün tutursunuz? Telefonla da əlçatanıq.',
    'f.name': 'Adınız',
    'f.name.ph': 'Məsələn, Elçin',
    'f.phone': 'Telefon',
    'f.phone.ph': '+994 50 000 00 00',
    'f.address': 'Ünvan və ya rayon',
    'f.address.ph': 'Məsələn, Yasamal, Həsən Əliyev küç.',
    'f.product': 'Nə lazımdır',
    'f.product.any': 'Hələ bilmirəm, məsləhət verin',
    'f.time': 'Əlverişli vaxt',
    'f.time.any': 'İstənilən vaxt',
    'f.time.morning': 'Səhər (9:00-12:00)',
    'f.time.day': 'Gündüz (12:00-17:00)',
    'f.time.evening': 'Axşam (17:00-20:00)',
    'f.note': 'Qeyd',
    'f.note.ph': 'Pəncərənin ölçüsü, mərtəbə, istəklər',
    'f.submit': 'Sorğunu WhatsApp-a göndər',
    'f.privacy': 'Məlumatlar heç yerdə saxlanmır. Yalnız sizin mesajınıza düşür.',
    'err.name': 'Adınızı daxil edin',
    'err.phone': 'Düzgün telefon nömrəsi daxil edin',
    'pending.title': 'Əlaqə məlumatları tezliklə əlavə olunacaq',
    'pending.text': 'Mağazanın telefon və WhatsApp nömrəsi hələ göstərilməyib, ona görə sorğu göndərmək hələlik mümkün deyil.',
    'pending.note': 'Əlaqə məlumatları dəqiqləşdirilir',
    'ok.title': 'Sorğu hazırdır',
    'ok.text': 'WhatsApp hazır mesajla açıldı. «Göndər» düyməsini basın, sizinlə əlaqə saxlayacağıq.',
    'ok.open': 'WhatsApp-ı aç',
    'ok.fallback': 'Alınmadı? Başqa üsulla əlaqə saxlayın:',
    'ok.call': 'Zəng et',
    'ok.email': 'Email yaz',
    'msg.title': 'Salam! Ölçü götürmək üçün usta çağırmaq istəyirəm.',
    'msg.name': 'Ad',
    'msg.phone': 'Telefon',
    'msg.address': 'Ünvan',
    'msg.product': 'Nə lazımdır',
    'msg.time': 'Əlverişli vaxt',
    'msg.note': 'Qeyd',
    'msg.subject': 'Usta çağırışı sorğusu',

    'contacts.eyebrow': 'Əlaqə',
    'contacts.title': 'Bizi necə tapmaq olar',
    'contacts.lead': 'Zəng edin, yazın və ya mağazaya gəlin.',
    'c.phone': 'Telefon',
    'c.wa': 'WhatsApp',
    'c.email': 'Email',
    'c.address': 'Ünvan',
    'c.hours': 'İş saatları',
    'c.social': 'Sosial şəbəkələr',
    'map.title': 'Xəritə: {brand} mağazası, Bakı',
    'map.open': 'Google Maps-də aç',

    'footer.tag': 'Bakıda jalüz və darvazalar',
    'footer.rights': 'Bütün hüquqlar qorunur.',
    'bar.label': 'Sürətli əməliyyatlar',
    'bar.call': 'Zəng',
    'bar.wa': 'WhatsApp',
    'bar.measure': 'Ölçü'
  }
};
