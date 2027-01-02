/*
 * Smart maktabi — uch tilli tarjima (O'zbek · Русский · English).
 * Sahifa o'zbek tilida yoziladi; bu fayl matnlarni tanlangan tilga almashtiradi,
 * JavaScript keyinroq qo'shgan matnlarni ham (MutationObserver orqali).
 * Lug'at: [o'zbekcha asl matn, ruscha, inglizcha] yoki asl matn inglizcha bo'lsa {uz, ru, en}.
 */
(function () {
  var D = {};
  function add(list) { list.forEach(function (r) { D[r[0]] = { ru: r[1], en: r[2], uz: r[3] }; }); }

  add([
    /* olimpiadalar katalogi */
    ['Olimpiadalar', 'Олимпиады', 'Olympiads'],
    ['Olimpiadalar katalogi', 'Каталог олимпиад', 'Olympiad catalogue'],
    ['Xalqaro olimpiadalar', 'Международные олимпиады', 'International olympiads'],
    ['Respublika olimpiadalari', 'Республиканские олимпиады', 'National olympiads'],
    ['Olimpiadalar katalogi — Smart maktabi', 'Каталог олимпиад — школа Smart', 'Olympiad catalogue — Smart School'],
  ]);
  add([
    /* header, menu, hero */
    ['A smarter way to learn.', 'Учиться — по-умному.', 'A smarter way to learn.', "Bilim olishning aqlli yo'li."],
    ['A brighter way to grow.', 'Расти — ярко.', 'A brighter way to grow.', "Yorqin kelajak sari."],
    ["Qiziqish innovatsiya bilan, ijod bilim bilan uchrashadigan maktab. Asosiy fanlar AQSh ta'lim tizimi asosida ingliz tilida o'qitiladi.", 'Школа, где любопытство встречается с инновациями, а творчество — со знаниями. Основные предметы преподаются на английском по американской системе.', 'A school where curiosity meets innovation and creativity meets knowledge. Core subjects are taught in English on a US-based system.'],
    ['Qabulga ariza', 'Подать заявку', 'Apply for admission'],
    ['Maktabni kashf eting', 'Узнать о школе', 'Explore our school'],
    ['Konsept dizayn — demo versiya, rasmiy sayt emas.', 'Концепт-дизайн — демо-версия, не официальный сайт.', 'Concept design — demo version, not the official website.'],
    ['Qabul ochiq · 1–11 sinflar', 'Приём открыт · 1–11 классы', 'Admissions open · Grades 1–11'],
    ["IELTS · 7-sinf o'quvchisi natijasi", 'IELTS · результат ученицы 7 класса', 'IELTS · a 7th-grader’s score'],
    ['3D tur', '3D-тур', '3D tour'],
    ["Ro'yxatdan o'tish", 'Регистрация', 'Register'],
    ["Ro'yxatdan", 'Онлайн', 'Online'],
    ["o'tish", 'регистрация', 'registration'],
    ['xususiy maktabi · Shahrisabz', 'частная школа · Шахрисабз', 'private school · Shahrisabz'],
    ['xususiy maktabi', 'частная школа', 'private school'],
    ['Maktab', 'Школа', 'School'],
    ['Biz haqimizda', 'О нас', 'About us'],
    ['3D virtual tur', '3D-виртуальный тур', '3D virtual tour'],
    ['Nega aynan Smart', 'Почему Smart', 'Why Smart'],
    ['Maktab hayoti', 'Школьная жизнь', 'School life'],
    ['Qabul', 'Приём', 'Admissions'],
    ["Onlayn ro'yxatdan o'tish", 'Онлайн-регистрация', 'Online registration'],
    ['Qabul jarayoni va hujjatlar', 'Порядок приёма и документы', 'Admission process and documents'],
    ["Ko'p beriladigan savollar", 'Частые вопросы', 'Frequently asked questions'],
    ['Dasturlar', 'Программы', 'Programmes'],
    ['IELTS va SAT', 'IELTS и SAT', 'IELTS and SAT'],
    ['Robototexnika va IT', 'Робототехника и IT', 'Robotics and IT'],
    ['Tanqidiy fikrlash', 'Критическое мышление', 'Critical thinking'],
    ['Mental arifmetika', 'Ментальная арифметика', 'Mental arithmetic'],
    ['Kids English', 'Kids English', 'Kids English'],
    ['Yangiliklar', 'Новости', 'News'],
    ['Aloqa', 'Контакты', 'Contact'],
    ['Bot', 'Бот', 'Bot'],
    ["Boshlang'ich ta'lim", 'Начальная школа', 'Primary school'],
    ["O'rta ta'lim", 'Средняя школа', 'Middle school'],
    ['Yuqori sinflar', 'Старшие классы', 'High school'],
    ["Yosh oralig'i taxminiy, sinfga qarab ko'rsatilgan.", 'Возраст указан ориентировочно, по классу.', 'Ages are approximate, based on grade.'],
    ['Telegram', 'Telegram', 'Telegram'], ['Instagram', 'Instagram', 'Instagram'], ['Telegram bot', 'Telegram-бот', 'Telegram bot'],

    /* marquee & about */
    ["Ingliz tilida ta'lim", 'Обучение на английском', 'Teaching in English'],
    ['Robototexnika', 'Робототехника', 'Robotics'],
    ['1–11 sinf', '1–11 классы', 'Grades 1–11'],
    ['More than a school. A place to discover your potential.', 'Больше, чем школа. Место, где раскрывается ваш потенциал.', 'More than a school. A place to discover your potential.', "Shunchaki maktab emas. Salohiyatingizni kashf etadigan maskan."],
    ["Smart — Shahrisabzdagi 1-sinfdan 11-sinfgacha o'quvchilarni qabul qiladigan xususiy maktab. Asosiy fanlar AQSh ta'lim tizimi asosida ingliz tilida o'qitiladi. Shu bilan birga, IELTS, SAT, tanqidiy fikrlash, robototexnika va IT bo'yicha qo'shimcha darslar ham bor. Maktab direktori Boburbek Tukhtaev, Qashqadaryodagi IELTS instruktori sifatida tanilgan.",
      'Smart — частная школа в Шахрисабзе для учеников с 1 по 11 класс. Основные предметы преподаются на английском языке по американской системе. Также есть дополнительные занятия по IELTS, SAT, критическому мышлению, робототехнике и IT. Директор школы — Бобурбек Тухтаев, известный в Кашкадарье преподаватель IELTS.',
      'Smart is a private school in Shahrisabz for students in grades 1 to 11. Core subjects are taught in English on a US-based system, with extra classes in IELTS, SAT, critical thinking, robotics and IT. The school is led by Boburbek Tukhtaev, known in Kashkadarya as an IELTS instructor.'],
    ['Falsafamiz', 'Наша философия', 'Our philosophy'],
    ["Farzandingiz iste'dodini kashf qilish: kuchli o'qituvchilar va qadriyatlarga mos muhitda.", 'Раскрыть талант вашего ребёнка — с сильными учителями, в среде, близкой к нашим ценностям.', "Discovering your child's talent — with strong teachers, in an environment true to our values."],
    ['Missiya', 'Миссия', 'Mission'],
    ["Xalqaro saviyadagi ta'limni Shahrisabzga olib kelish.", 'Принести образование международного уровня в Шахрисабз.', 'Bringing international-standard education to Shahrisabz.'],
    ['Yondashuv', 'Подход', 'Approach'],
    ["Tanqidiy fikrlash, texnologiya va til ko'nikmalari bir tizimda.", 'Критическое мышление, технологии и языковые навыки в одной системе.', 'Critical thinking, technology and language skills in one system.'],
    ['Rivojlanish', 'Развитие', 'Growth'],
    ["Akademik bilim bilan birga sport, ijod va shaxsiy o'sish.", 'Помимо учёбы — спорт, творчество и личностный рост.', 'Sport, creativity and personal growth alongside academics.'],
    ["Missiya va falsafa matni maktab e'lonlari asosida yozilgan namuna; rasmiy matn maktab bilan tasdiqlanadi.", 'Тексты миссии и философии — примеры на основе объявлений школы; официальный текст согласуется со школой.', "The mission and philosophy texts are samples based on the school's announcements; the official wording will be agreed with the school."],
    ['AQSh tizimi', 'Система США', 'US system'],
    ['asosiy fanlar inglizcha', 'основные предметы на английском', 'core subjects in English'],
    ['Foto joyi', 'Место для фото', 'Photo placeholder'],
    ['sinfxona', 'класс', 'classroom'],
    ["o'quvchilar", 'ученики', 'students'],

    /* 3D */
    ["Smart binosining 4 qavatini aylanib chiqing: qavatni bosing — kamera derazadan ichkariga olib kiradi, xonalar bo'ylab o'zingiz yurasiz.", "Осмотрите 4 этажа здания Smart: нажмите на этаж — камера влетит в окно, а дальше ходите по кабинетам сами.", "Explore the 4 floors of the Smart building: tap a floor and the camera flies in through the window, then walk the rooms yourself."],
    ["Bino, ko'chalar va atrofdagi binolar haqiqiy joylashuvi bo'yicha (xarita: © OpenStreetMap mualliflari), xonalar qavat rejalari va maktab suratlari asosida qurilgan. Uzoqdagi uylar va mayda jihozlar taxminiy.", "Здание, улицы и соседние постройки стоят на своих реальных местах (карта: © участники OpenStreetMap), кабинеты сделаны по поэтажным планам и фотографиям школы. Дальние дома и мелкие детали приблизительны.", "The building, streets and neighbouring buildings are in their real positions (map: © OpenStreetMap contributors); rooms follow the floor plans and photos of the school. Distant houses and small details are approximate."],
    ["Umumiy", "Общий вид", "Overview"],
    ["Old", "Спереди", "Front"],
    ["Yon", "Сбоку", "Side"],
    ["Orqa", "Сзади", "Back"],
    ["Kirish", "Вход", "Entrance"],
    ["Ko'cha", "Улица", "Street"],
    ["Bog'", "Парк", "Park"],
    ["Bog'cha", "Детский сад", "Kindergarten"],
    ['Zina', 'Лестница', 'Stairs'],
    ["Qavatni tanlang va ustiga bosing", "Выберите этаж и нажмите на него", "Choose a floor and click it"],
    ["360° · Aylantirish uchun suring", "360° · Потяните, чтобы повернуть", "360° · Drag to rotate"],
    ["Tashqariga", "Наружу", "Outside"],
    ["Deraza", "Окно", "Window"],
    ["Foye", "Фойе", "Lobby"],
    ["Yo'lak", "Коридор", "Corridor"],
    ["Markaz", "Центр", "Centre"],
    ["Parda", "Шторы", "Curtains"],
    ["Chiroq", "Свет", "Lights"],
    ["WASD — yurish · suring — qarash", "WASD — ходить · тяните — смотреть", "WASD to walk · drag to look"],
    ["Pastki qavat", "Этаж ниже", "Floor down"],
    ["Yuqori qavat", "Этаж выше", "Floor up"],
    ["Qavatga kirish", "Войти на этаж", "Enter this floor"],
    ["Boshlang'ich ko'rinish", "Исходный вид", "Reset view"],
    ["Yuqoriroqdan", "Выше", "Look from higher"],
    ["Pastroqdan", "Ниже", "Look from lower"],
    ["Yopish", "Закрыть", "Close"],
    ["Yurish joystigi", "Джойстик ходьбы", "Walking joystick"],
    ["3D ko'rinish bu qurilmada ochilmadi", "3D-режим не открылся на этом устройстве", "The 3D view didn't open on this device"],
    ["Brauzer WebGL'ni qo'llamaydi yoki u o'chirilgan. Xonalar haqida pastdagi ro'yxatdan bilib olishingiz mumkin.", "Браузер не поддерживает WebGL, или он отключён. О кабинетах можно узнать из списка ниже.", "Your browser doesn't support WebGL or it is turned off. You can read about the rooms in the list below."],
    ['Virtual kampus', 'Виртуальный кампус', 'Virtual campus'],
    ['Smart binosi ichiga kiring', 'Загляните внутрь здания Smart', 'Step inside the Smart building'],
    ['Smart binosining 4 qavatini aylanib chiqing: qavatni tanlang, xonaga bosing yoki avtomatik turni yoqing.', 'Пройдитесь по 4 этажам здания Smart: выберите этаж, нажмите на кабинет или включите автотур.', 'Walk through all 4 floors of the Smart building: pick a floor, tap a room or start the guided tour.'],
    ['Bino', 'Здание', 'Building'],
    ['← Bino', '← Здание', '← Building'],
    ['Binoga yoki qavatga bosing', 'Нажмите на здание или этаж', 'Tap the building or a floor'],
    ['Kirish va qabulxona', 'Вход и ресепшн', 'Entrance and reception'],
    ['Dars xonalari', 'Учебные классы', 'Classrooms'],
    ['Dars xonalari va sport zali', 'Классы и спортзал', 'Classrooms and gym'],
    ['Kovorking', 'Коворкинг', 'Coworking'],
    ['Qavatlar', 'Этажи', 'Floors'],
    ['Turni boshlash', 'Начать тур', 'Start tour'],
    ["To'xtatish", 'Остановить', 'Stop'],
    ['Xaritada ochish', 'Открыть на карте', 'Open in Maps'],
    ['3D kampus yuklanmoqda', '3D-кампус загружается', 'Loading the 3D campus'],
    ['Qavat tayyorlanmoqda…', 'Этаж готовится…', 'Preparing the floor…'],
    ['Bir necha soniya', 'Несколько секунд', 'Just a few seconds'],
    ["3D ko'rinish bu qurilmada ochilmadi. Pastdagi xonalar ro'yxatidan foydalaning.", '3D-режим не открылся на этом устройстве. Воспользуйтесь списком ниже.', "The 3D view didn't open on this device. Use the list below."],
    ["Xonalar joylashuvi maktabning qavat rejalari asosida, fasad bino surati asosida qurilgan. Mebel va jihozlar shartli ko'rsatilgan.", 'Расположение кабинетов построено по поэтажным планам школы, фасад — по фотографии здания. Мебель и оборудование показаны условно.', "Room layout follows the school's floor plans and the facade follows a photo of the building. Furniture and equipment are illustrative."],
    ['← Oldingi', '← Назад', '← Previous'],
    ['Keyingi →', 'Далее →', 'Next →'],
    ['Foto/360° joyi', 'Место для фото/360°', 'Photo/360° placeholder'],
    ['IT xonasi', 'Кабинет IT', 'IT room'],
    ['Ingliz tili xonasi', 'Кабинет английского', 'English room'],
    ['Ona tili xonasi', 'Кабинет родного языка', 'Mother tongue room'],
    ['SAT xonasi', 'Кабинет SAT', 'SAT room'],
    ['Matematika xonasi', 'Кабинет математики', 'Maths room'],
    ["Ma'ruza xonasi", 'Лекционный зал', 'Lecture room'],
    ['Qabulxona', 'Ресепшн', 'Reception'],
    ['Sport zali', 'Спортзал', 'Gym'],
    ['Ingliz tili', 'Английский', 'English'],
    ['Ona tili', 'Родной язык', 'Mother tongue'],
    ['Matematika', 'Математика', 'Maths'],
    ["Ma'ruza", 'Лекции', 'Lectures'],
    ['Kompyuter savodxonligi, dasturlash va robototexnika darslari.', 'Компьютерная грамотность, программирование и робототехника.', 'Computer literacy, programming and robotics classes.'],
    ['Kompyuterlar', 'Компьютеры', 'Computers'],
    ['Dasturlash asoslari', 'Основы программирования', 'Programming basics'],
    ["Ingliz tili va ingliz tilida o'tiladigan asosiy fanlar uchun sinfxona.", 'Класс для английского языка и основных предметов на английском.', 'A classroom for English and core subjects taught in English.'],
    ['Ingliz tilidagi darslar', 'Уроки на английском', 'Lessons in English'],
    ['Kichik guruhlar', 'Небольшие группы', 'Small groups'],
    ['IELTS tayyorgarligi', 'Подготовка к IELTS', 'IELTS preparation'],
    ["Ona tili va adabiyot darslari o'tiladigan sinfxona.", 'Класс для уроков родного языка и литературы.', 'A classroom for mother tongue and literature lessons.'],
    ['Adabiyot', 'Литература', 'Literature'],
    ["Nutq va yozuv ko'nikmalari", 'Навыки речи и письма', 'Speaking and writing skills'],
    ["AQSh universitetlariga kirish imtihoni SAT'ga tayyorgarlik xonasi.", 'Кабинет подготовки к SAT — вступительному экзамену в вузы США.', 'A room for preparing for the SAT, the US university entrance exam.'],
    ['SAT matematika', 'SAT: математика', 'SAT maths'],
    ['SAT reading va writing', 'SAT: reading и writing', 'SAT reading and writing'],
    ['Sinov imtihonlari', 'Пробные экзамены', 'Mock exams'],
    ['Matematika va mental arifmetika darslari uchun sinfxona.', 'Класс для математики и ментальной арифметики.', 'A classroom for maths and mental arithmetic.'],
    ['Mantiqiy masalalar', 'Логические задачи', 'Logic problems'],
    ["Katta guruhlar uchun ma'ruza, taqdimot va seminarlar xonasi.", 'Зал для лекций, презентаций и семинаров для больших групп.', 'A room for lectures, presentations and seminars for large groups.'],
    ["Ma'ruzalar", 'Лекции', 'Lectures'],
    ['Taqdimotlar', 'Презентации', 'Presentations'],
    ['Seminarlar', 'Семинары', 'Seminars'],
    ['Ota-onalar va mehmonlarni kutib olish, qabul va maslahat joyi.', 'Место встречи родителей и гостей, приёма и консультаций.', 'Where parents and guests are welcomed, admissions handled and questions answered.'],
    ["Qabul bo'yicha maslahat", 'Консультации по приёму', 'Admissions advice'],
    ['Hujjatlarni topshirish', 'Подача документов', 'Document submission'],
    ['Mehmonlar uchun kutish joyi', 'Зона ожидания для гостей', 'Waiting area for guests'],
    ["Gimnastika, karate va jamoaviy o'yinlar uchun katta zal.", 'Большой зал для гимнастики, карате и командных игр.', 'A large hall for gymnastics, karate and team games.'],
    ['Gimnastika', 'Гимнастика', 'Gymnastics'],
    ['Karate', 'Карате', 'Karate'],
    ["Jamoaviy o'yinlar", 'Командные игры', 'Team games'],
    ["O'quvchilar mustaqil ishlashi, loyihalar va guruh ishlari uchun ochiq maydon.", 'Открытое пространство для самостоятельной работы, проектов и групповых заданий.', 'An open space for independent study, projects and group work.'],
    ['Mustaqil ishlash', 'Самостоятельная работа', 'Independent study'],
    ['Guruh loyihalari', 'Групповые проекты', 'Group projects'],
    ['Dam olish zonasi', 'Зона отдыха', 'Lounge area'],
    ['Qavat rejasi', 'План этажа', 'Floor plan'],
    ['Kunduz / tun', 'День / ночь', 'Day / night'],
    ['Tungi rejim', 'Ночной режим', 'Night mode'],
    ['Yaqinlashtirish', 'Приблизить', 'Zoom in'],
    ['Uzoqlashtirish', 'Отдалить', 'Zoom out'],
    ["Umumiy ko'rinish", 'Общий вид', 'Overview'],
    ["To'liq ekran", 'Во весь экран', 'Full screen'],
    ['Panelni yopish', 'Закрыть панель', 'Close panel'],
    ['Oldingi xona', 'Предыдущий кабинет', 'Previous room'],
    ['Keyingi xona', 'Следующий кабинет', 'Next room'],
    ['Maktabning interaktiv 3D modeli', 'Интерактивная 3D-модель школы', 'Interactive 3D model of the school'],

    /* programmes */
    ["Ta'lim dasturlari", 'Образовательные программы', 'Programmes'],
    ["Har bir bosqich — o'z rangida", 'У каждой ступени — свой цвет', 'Every stage has its own colour'],
    ["Asosiy maktab dasturi va qo'shimcha yo'nalishlar maktabning rasmiy e'lonlariga asoslangan.", 'Основная программа и дополнительные направления — по официальным объявлениям школы.', "The core curriculum and extra tracks are based on the school's official announcements."],
    ['1–4 sinf', '1–4 классы', 'Grades 1–4'], ['5–9 sinf', '5–9 классы', 'Grades 5–9'], ['10–11 sinf', '10–11 классы', 'Grades 10–11'],
    ['Ingliz tilida mustahkam poydevor, mental arifmetika va bolalar uchun ingliz tili darslari.', 'Прочная база английского, ментальная арифметика и детский английский.', 'A solid foundation in English, mental arithmetic and English for young learners.'],
    ['AQSh tizimi asosida asosiy fanlar, tanqidiy fikrlash, robototexnika va IT.', 'Основные предметы по американской системе, критическое мышление, робототехника и IT.', 'Core subjects on a US-based system, critical thinking, robotics and IT.'],
    ['Xorijiy universitetlarga tayyorgarlik: IELTS va SAT chuqurlashtirilgan dasturi.', 'Подготовка к зарубежным вузам: углублённая программа IELTS и SAT.', 'Preparation for universities abroad: in-depth IELTS and SAT programme.'],
    ['IELTS', 'IELTS', 'IELTS'], ['SAT', 'SAT', 'SAT'], ['IT', 'IT', 'IT'],
    ['Xalqaro ingliz tili imtihoniga tizimli tayyorgarlik.', 'Системная подготовка к международному экзамену по английскому.', 'Structured preparation for the international English exam.'],
    ['AQSh universitetlariga kirish uchun tayyorgarlik.', 'Подготовка к поступлению в вузы США.', 'Preparation for admission to US universities.'],
    ['Muammoni tahlil qilish va asoslangan xulosa chiqarish.', 'Анализ проблем и обоснованные выводы.', 'Analysing problems and drawing well-founded conclusions.'],
    ["Robot yig'ish va dasturlash orqali muhandislik asoslari.", 'Основы инженерии через сборку и программирование роботов.', 'Engineering basics through building and programming robots.'],
    ['Kompyuter savodxonligi va dasturlash.', 'Компьютерная грамотность и программирование.', 'Computer literacy and programming.'],
    ['Tez hisoblash va diqqatni rivojlantirish.', 'Быстрый счёт и развитие внимания.', 'Fast calculation and better focus.'],
    ["Kichik yoshdagilar uchun o'yinli ingliz tili.", 'Английский в игровой форме для малышей.', 'Playful English for young children.'],

    /* why */
    ['Nega aynan Smart?', 'Почему именно Smart?', 'Why Smart?'],
    ["Shahrisabzda xalqaro saviyadagi ta'lim", 'Образование международного уровня в Шахрисабзе', 'International-standard education in Shahrisabz'],
    ['sinf bosqichi', 'классов', 'grade levels'],
    ['1-sinfdan 11-sinfgacha barcha sinflarga qabul ochiq.', 'Приём открыт во все классы с 1 по 11.', 'Admissions are open for every grade from 1 to 11.'],
    ["qo'shimcha yo'nalish", 'дополнительных направлений', 'extra tracks'],
    ['IELTS, SAT, tanqidiy fikrlash, robototexnika, IT, mental arifmetika, kids English.', 'IELTS, SAT, критическое мышление, робототехника, IT, ментальная арифметика, Kids English.', 'IELTS, SAT, critical thinking, robotics, IT, mental arithmetic, Kids English.'],
    ['IELTS ball', 'балл IELTS', 'IELTS band'],
    ["7-sinf o'quvchisining umumiy natijasi. Natija uchun Dubay sayohati va almashinuv dasturi yutilgan.", 'Общий балл ученицы 7 класса. За этот результат она выиграла поездку в Дубай и программу обмена.', 'Overall score of a 7th-grade student, who won a trip to Dubai and an exchange programme for it.'],
    ['IELTS imtihonlari', 'экзамены IELTS', 'IELTS exams'],
    ["Maktab ma'lumotiga ko'ra, Qashqadaryoda IDP va British Council imtihonlari faqat Smart'da o'tkaziladi.", 'По данным школы, в Кашкадарье экзамены IDP и British Council проводятся только в Smart.', 'According to the school, Smart is the only venue in Kashkadarya for IDP and British Council exams.'],
    ["Barcha raqamlar maktabning rasmiy Telegram kanalidan olingan. O'quvchilar va o'qituvchilar soni ma'lum bo'lgach qo'shiladi.", 'Все цифры взяты из официального Telegram-канала школы. Число учеников и учителей добавим, когда оно будет известно.', "All figures come from the school's official Telegram channel. Student and teacher numbers will be added once known."],

    /* life */
    ['Har kuni — yangi kashfiyot', 'Каждый день — новое открытие', 'Every day, a new discovery'],
    ["Darslar, tajribalar, sport va bayramlar. Suratlar — maktabning o'zidan.", 'Уроки, опыты, спорт и праздники. Все фото — из самой школы.', 'Lessons, experiments, sport and celebrations. Every photo comes from the school itself.'],
    ["Suratlar maktabning rasmiy Telegram kanalidan va maktab arxividan olingan.", 'Фото взяты из официального Telegram-канала и архива школы.', "Photos come from the school's official Telegram channel and archive."],
    ['Darsda', 'На уроке', 'In class'], ['Sinfxonalar', 'Классы', 'Classrooms'], ['Sayohatlar', 'Поездки', 'Trips'], ['Markaziy Osiyo olimpiadasida 1-o\'rinlar', 'Первые места на олимпиаде Центральной Азии', 'First places at the Central Asian olympiad'], ["Boshlang'ich sinf o'quvchilarimiz Markaziy Osiyo davlatlari olimpiadasidan oliy va 1-o'rinlar bilan qaytishdi.", 'Наши ученики начальных классов вернулись с олимпиады стран Центральной Азии с высшими и первыми местами.', 'Our primary pupils came back from the Central Asian countries olympiad with top awards and first places.'], ['Xalqaro olimpiadalar', 'Международные олимпиады', 'International olympiads'], ['Olimpiada', 'Олимпиада', 'Olympiad'], ['TIMO: 1 oltin, 4 kumush, 2 bronza', 'TIMO: 1 золото, 4 серебра, 2 бронзы', 'TIMO: 1 gold, 4 silver, 2 bronze'], ["Turk xalqaro matematika olimpiadasida o'quvchilarimiz yana 5 ta faxriy yorliq olishdi.", 'На Тюркской международной математической олимпиаде наши ученики получили ещё 5 почётных грамот.', 'At the Turkic International Mathematical Olympiad our students also earned 5 merit awards.'], ['Tadbirlar', 'Мероприятия', 'Events'], ['Bitiruvchilar', 'Выпускники', 'Graduates'], ['Bitiruv kechasi', 'Выпускной вечер', 'Graduation day'], ['Sport yutuqlari', 'Спортивные успехи', 'Sports achievements'], ['Tajribalar', 'Опыты', 'Experiments'], ['Sport', 'Спорт', 'Sport'], ['Kutubxona', 'Библиотека', 'Library'], ['Yutuqlar', 'Достижения', 'Achievements'],
    ['Kattalashtirish', 'Увеличить', 'Enlarge'],
    ["Surat ko'rinishi", 'Просмотр фото', 'Photo view'],

    /* admission */
    ['Qabul 2026–2027', 'Приём 2026–2027', 'Admissions 2026–2027'],
    ["Your child's future starts here.", 'Будущее вашего ребёнка начинается здесь.', "Your child's future starts here.", 'Farzandingiz kelajagi shu yerdan boshlanadi.'],
    ['Barcha sinflar (1–11) uchun qabul davom etmoqda. Ariza Google Form yoki maktab Telegram boti orqali topshiriladi.', 'Идёт приём во все классы (1–11). Заявку можно подать через Google Form или Telegram-бот школы.', "Admissions are open for all grades (1–11). Apply via the Google Form or the school's Telegram bot."],
    ["So'rov yuboring", 'Отправьте заявку', 'Send an enquiry'],
    ["Pastdagi formani to'ldiring yoki @smartmaktabibot orqali yozing.", 'Заполните форму ниже или напишите в @smartmaktabibot.', 'Fill in the form below or message @smartmaktabibot.'],
    ['Maktabga tashrif', 'Визит в школу', 'Visit the school'],
    ["Qulay vaqtda maktabni ko'rish uchun kelishib oling.", 'Договоритесь об удобном времени, чтобы посмотреть школу.', 'Arrange a convenient time to see the school.'],
    ["Qabul bo'limi bilan suhbat", 'Беседа с приёмной комиссией', 'Meet the admissions team'],
    ['Farzandingiz sinfi va dasturlar haqida savollaringizga javob olasiz.', 'Ответим на вопросы о классе и программах для вашего ребёнка.', "Get answers about your child's class and programmes."],
    ['Hujjatlarni topshiring', 'Подайте документы', 'Submit documents'],
    ['Pasport, guvohnoma, tabel nusxalari, ariza va 3×4 rasm.', 'Копии паспорта, свидетельства, табеля, заявление и фото 3×4.', 'Copies of passport, birth certificate and report card, an application and a 3×4 photo.'],
    ['Sayohatni boshlang', 'Начните путь', 'Begin the journey'],
    ['Farzandingiz Smart oilasining bir qismiga aylanadi.', 'Ваш ребёнок становится частью семьи Smart.', 'Your child becomes part of the Smart family.'],
    ['Kerakli hujjatlar', 'Необходимые документы', 'Required documents'],
    ['Ota yoki onaning pasport nusxasi', 'Копия паспорта отца или матери', "Copy of a parent's passport"],
    ["Bolaning tug'ilganlik haqidagi guvohnomasi nusxasi", 'Копия свидетельства о рождении ребёнка', "Copy of the child's birth certificate"],
    ['Ariza', 'Заявление', 'Application form'],
    ['Oldingi maktabdan tabel nusxasi', 'Копия табеля из прежней школы', 'Copy of the report card from the previous school'],
    ['3×4 rasm', 'Фото 3×4', '3×4 photo'],
    ['Onlayn ariza · 5 qadam', 'Онлайн-заявка · 5 шагов', 'Online application · 5 steps'],
    ["Ota-ona va o'quvchi ma'lumotlari, hujjatlar nusxasi va maktabga tashrif vaqti — hammasi bir joyda, taxminan 5 daqiqada.", 'Данные родителя и ученика, копии документов и время визита — всё в одном месте, примерно за 5 минут.', 'Parent and student details, document copies and a visit time — all in one place, in about 5 minutes.'],
    ["Ota-ona ma'lumotlari", 'Данные родителя', 'Parent details'],
    ["O'quvchi haqida", 'Об ученике', 'About the student'],
    ['Hujjatlar nusxalari', 'Копии документов', 'Document copies'],
    ['Tashrif vaqti', 'Время визита', 'Visit time'],
    ['Tekshirish va yuborish', 'Проверка и отправка', 'Review and submit'],
    ['Arizani boshlash →', 'Начать заявку →', 'Start application →'],

    /* faq */
    ['Ochiq eshiklar kuni', 'День открытых дверей', 'Open day'],
    ["Keyingi uchrashuv sanasi tez orada e'lon qilinadi", 'Дата следующей встречи будет объявлена скоро', 'The next date will be announced soon'],
    ["Ota-onalar uchun maktab bo'ylab sayohat va o'qituvchilar bilan suhbat.", 'Экскурсия по школе и беседа с учителями для родителей.', 'A school tour and a chat with teachers for parents.'],
    ['Kanalni kuzatish', 'Следить за каналом', 'Follow the channel'],
    ['Qaysi sinflarga qabul bor?', 'В какие классы идёт приём?', 'Which grades are admitting?'],
    ['1-sinfdan 11-sinfgacha barcha sinflarga qabul davom etmoqda.', 'Идёт приём во все классы с 1 по 11.', 'Admissions are open for every grade from 1 to 11.'],
    ["Darslar qaysi tilda o'tiladi?", 'На каком языке ведутся уроки?', 'What language are lessons taught in?'],
    ["Asosiy fanlar AQSh ta'lim tizimi asosida ingliz tilida o'qitiladi.", 'Основные предметы преподаются на английском по американской системе.', 'Core subjects are taught in English on a US-based system.'],
    ['Qanday hujjatlar kerak?', 'Какие документы нужны?', 'Which documents are needed?'],
    ["Ota-onaning pasport nusxasi, bolaning tug'ilganlik guvohnomasi nusxasi, ariza, tabel nusxasi va 3×4 rasm.", 'Копия паспорта родителя, копия свидетельства о рождении ребёнка, заявление, копия табеля и фото 3×4.', "Copy of a parent's passport, copy of the child's birth certificate, an application, a copy of the report card and a 3×4 photo."],
    ['Ariza qanday topshiriladi?', 'Как подать заявку?', 'How do I apply?'],
    ['Maktab kanalidagi Google Form orqali yoki @smartmaktabibot Telegram boti orqali.', 'Через Google Form в канале школы или через Telegram-бот @smartmaktabibot.', "Through the Google Form in the school's channel or the @smartmaktabibot Telegram bot."],
    ['Maktab formasi qanday?', 'Какая школьная форма?', "What's the school uniform?"],
    ["O'g'il bolalar: qora shim va oq ko'ylak. Qizlar: oq ustki kiyim va tizzadan pastgacha qora yubka. Umumiy jilet-kostyum o'quv yili boshlangach tikiladi.", 'Мальчики: чёрные брюки и белая рубашка. Девочки: белый верх и чёрная юбка ниже колена. Общий жилет-костюм шьётся после начала учебного года.', 'Boys: black trousers and a white shirt. Girls: a white top and a black skirt below the knee. A shared vest-and-suit set is tailored after the school year starts.'],
    ["O'qish narxi qancha?", 'Сколько стоит обучение?', 'How much are the fees?'],
    ["Narxlar haqida +998 95 049 00 32 raqami orqali qabul bo'limidan aniqlang.", 'О стоимости узнайте в приёмной по номеру +998 95 049 00 32.', 'Ask the admissions office about fees on +998 95 049 00 32.'],

    /* voices, news */
    ['Fikrlar', 'Отзывы', 'Testimonials'],
    ["Ota-onalar va o'quvchilar ovozi", 'Голоса родителей и учеников', 'Voices of parents and students'],
    ["Tasdiqlangan fikr shu yerga qo'yiladi", 'Здесь будет подтверждённый отзыв', 'A verified testimonial will go here'],
    ['Ota-ona fikri', 'Отзыв родителя', 'Parent'], ["O'quvchi fikri", 'Отзыв ученика', 'Student'], ["O'qituvchi fikri", 'Отзыв учителя', 'Teacher'], ['Bitiruvchi fikri', 'Отзыв выпускника', 'Graduate'],
    ["Bu joyga faqat ruxsat bilan olingan haqiqiy fikrlar qo'yiladi. Hozircha bo'sh kartalar ko'rsatilgan.", 'Здесь будут только реальные отзывы, опубликованные с разрешения. Пока карточки пустые.', 'Only real testimonials, shared with permission, will go here. The cards are empty for now.'],
    ["Maktabda nimalar bo'lyapti", 'Что происходит в школе', "What's happening at school"],
    ['Barcha sinflarga qabul davom etmoqda', 'Идёт приём во все классы', 'Admissions open for all grades'],
    ['1–11 sinflar uchun hujjatlar Google Form yoki bot orqali qabul qilinadi.', 'Документы в 1–11 классы принимаются через Google Form или бот.', 'Documents for grades 1–11 are accepted via the Google Form or the bot.'],
    ['Yutuq', 'Достижение', 'Achievement'],
    ["7-sinf o'quvchisi IELTS'dan 8.0 oldi", 'Ученица 7 класса получила 8.0 по IELTS', 'A 7th-grader scored 8.0 in IELTS'],
    ['Natija uchun Dubayga sayohat va almashinuv dasturi yutildi.', 'За результат — поездка в Дубай и программа обмена.', 'The result won a trip to Dubai and an exchange programme.'],
    ['Imtihonlar', 'Экзамены', 'Exams'],
    ['IDP va British Council IELTS imtihonlari', 'Экзамены IELTS от IDP и British Council', 'IDP and British Council IELTS exams'],
    ["Maktab ma'lumotiga ko'ra, viloyatda bu imtihonlar Smart'da o'tkaziladi.", 'По данным школы, в области эти экзамены проходят в Smart.', 'According to the school, these exams are held at Smart in the region.'],
    ["Ish o'rinlari", 'Вакансии', 'Careers'],
    ["Jamoamizga qo'shiling", 'Присоединяйтесь к команде', 'Join our team'],
    ["Psixolog, kutubxonachi, boshlang'ich sinf, rus tili, mental arifmetika, gimnastika va karate o'qituvchilari kerak.", 'Нужны психолог, библиотекарь, учителя начальных классов, русского языка, ментальной арифметики, гимнастики и карате.', 'We are hiring a psychologist, a librarian, and teachers of primary grades, Russian, mental arithmetic, gymnastics and karate.'],
    ['Ochiq eshiklar', 'Открытые двери', 'Open day'],
    ["Sana maktabning Telegram kanalida e'lon qilinadi.", 'Дата будет объявлена в Telegram-канале школы.', "The date will be announced on the school's Telegram channel."],

    /* footer */
    ['Keling, tanishamiz.', 'Давайте знакомиться.', "Let's get acquainted."],
    ["Shahrisabzdagi xususiy maktab: 1–11 sinflar, ingliz tilidagi ta'lim va xalqaro imtihonlarga tayyorgarlik.", 'Частная школа в Шахрисабзе: 1–11 классы, обучение на английском и подготовка к международным экзаменам.', 'A private school in Shahrisabz: grades 1–11, teaching in English and preparation for international exams.'],
    ['Sahifalar', 'Страницы', 'Pages'],
    ['3D kampus', '3D-кампус', '3D campus'],
    ["Yo'nalishlar", 'Направления', 'Tracks'],
    ["Shahrisabz shahri, Xotira maydoni ro'parasida", 'г. Шахрисабз, напротив площади Хотира', 'Shahrisabz, opposite Xotira Square'],
    ['Filial: Chorshanba chorrahasi, 1-bino (bozor tomonda)', 'Филиал: перекрёсток Чоршанба, здание 1 (со стороны базара)', 'Branch: Chorshanba crossroads, building 1 (market side)'],
    ['Xaritada ochish →', 'Открыть на карте →', 'Open in maps →'],
    ['© 2026 Smart xususiy maktabi, Shahrisabz', '© 2026 Частная школа Smart, Шахрисабз', '© 2026 Smart private school, Shahrisabz'],
    ['Konsept dizayn · demo', 'Концепт-дизайн · демо', 'Concept design · demo'],

    ['Smart maktabi — Shahrisabz', 'Школа Smart — Шахрисабз', 'Smart School — Shahrisabz'],
    ["Ro'yxatdan o'tish — Smart maktabi", 'Регистрация — школа Smart', 'Registration — Smart School'],
    ['Til / Язык / Language', 'Язык', 'Language', 'Til'],
    /* text painted inside the 3D scene */
    ['QABUL', 'ПРИЁМ', 'ADMISSIONS'], ['ochiq', 'открыт', 'open'], ['YUTUQLAR', 'ДОСТИЖЕНИЯ', 'ACHIEVEMENTS'],
    ["7-sinf o'quvchisi", 'ученица 7 кл.', '7th-grader'], ['Dubay sayohati', 'поездка в Дубай', 'trip to Dubai'], ['imtihonlari', 'экзамены', 'exams'],
    /* attributes */
    ['Asosiy menyu', 'Главное меню', 'Main menu'],
    ['Menyuni ochish', 'Открыть меню', 'Open menu'],
    ['Menyuni yopish', 'Закрыть меню', 'Close menu'],
    ["Pastga o'tish", 'Прокрутить вниз', 'Scroll down'],
    ['Smart maktabi — bosh sahifa', 'Школа Smart — главная', 'Smart school — home'],
    ['Maktab binosi, quyosh va yashil adirlar tasvirlangan illyustratsiya', 'Иллюстрация: здание школы, солнце и зелёные холмы', 'Illustration of the school building, the sun and green hills'],
    ['Oldingi', 'Назад', 'Previous'], ['Keyingi', 'Далее', 'Next'],

    /* register page */
    ['Konsept dizayn — demo versiya, rasmiy sayt emas.', 'Концепт-дизайн — демо-версия, не официальный сайт.', 'Concept design — demo version, not the official site.'],
    ['Yuborilmoqda…', 'Отправляем…', 'Sending…'],
    ['Ariza yuborildi', 'Заявка отправлена', 'Application sent'],
    ["Arizangiz qabul bo'limiga yetib bordi. Tez orada siz bilan bog'lanamiz. Ariza raqamini saqlab qo'ying.", 'Ваша заявка поступила в приёмную комиссию. Скоро мы с вами свяжемся. Сохраните номер заявки.', 'Your application has reached the admissions office. We will contact you soon. Please keep your application number.'],
    ["Ariza hozir avtomatik yuborilmadi. Matnni nusxalab, botga jo'natishingiz mumkin.", 'Сейчас заявку не удалось отправить автоматически. Скопируйте текст и отправьте его боту.', "The application could not be sent automatically right now. Copy the text and send it to the bot."],
    ['Fayllar jami 5,5 MB dan oshmasligi kerak. Katta fayllarni olib tashlab, "tashrif kuni olib kelaman" belgisini qo\'ying.', 'Общий размер файлов — не более 5,5 МБ. Уберите большие файлы и отметьте «принесу в день визита».', 'Files must total no more than 5.5 MB. Remove large files and tick "I will bring them on the visit day".'],
    ["Ba'zi maydonlar noto'g'ri to'ldirilgan. Iltimos, tekshirib qayta yuboring.", 'Некоторые поля заполнены неверно. Проверьте и отправьте снова.', 'Some fields are filled in incorrectly. Please check and send again.'],
    ["Juda ko'p urinish bo'ldi. 3 daqiqadan keyin qayta yuboring.", 'Слишком много попыток. Отправьте снова через 3 минуты.', 'Too many attempts. Please try again in 3 minutes.'],
    ["Fayl hajmi yoki turi mos emas (JPG, PNG yoki PDF).", 'Размер или тип файла не подходит (JPG, PNG или PDF).', 'The file size or type is not accepted (JPG, PNG or PDF).'],
    ['PDF 4 MB dan katta', 'PDF больше 4 МБ', 'PDF is larger than 4 MB'],
    ['Konsept dizayn — demo versiya. Ariza hech qayerga yuborilmaydi va fayllar brauzeringizdan chiqmaydi.', 'Концепт-дизайн — демо-версия. Заявка никуда не отправляется, файлы не покидают ваш браузер.', "Concept design — demo version. The application isn't sent anywhere and files never leave your browser."],
    ['← Bosh sahifaga', '← На главную', '← Home'],
    ['Ota-ona', 'Родитель', 'Parent'], ["O'quvchi", 'Ученик', 'Student'], ['Hujjatlar', 'Документы', 'Documents'], ['Tashrif', 'Визит', 'Visit'], ['Tasdiqlash', 'Подтверждение', 'Confirm'],
    ['QABUL OCHIQ · 1–11 SINF · SMART ·', 'ПРИЁМ ОТКРЫТ · 1–11 КЛАСС · SMART ·', 'ADMISSIONS OPEN · GRADES 1–11 · SMART ·'],
    ["Savollar bo'lsa:", 'Есть вопросы?', 'Questions?'],
    ["Shahrisabz, Xotira maydoni ro'parasida", 'Шахрисабз, напротив площади Хотира', 'Shahrisabz, opposite Xotira Square'],
    ["Qabul bo'limi siz bilan shu ma'lumotlar orqali bog'lanadi.", 'Приёмная комиссия свяжется с вами по этим данным.', 'The admissions team will contact you using these details.'],
    ['Familiya, ism, sharif', 'Фамилия, имя, отчество', 'Full name'],
    ['Kim sifatida', 'Кем приходитесь', 'Relationship'],
    ['Ota', 'Отец', 'Father'], ['Ona', 'Мать', 'Mother'], ['Vasiy', 'Опекун', 'Guardian'],
    ['Telefon', 'Телефон', 'Phone'],
    ["Qo'shimcha telefon", 'Доп. телефон', 'Second phone'],
    ['Email', 'Email', 'Email'],
    ['ixtiyoriy', 'необязательно', 'optional'], ['Ixtiyoriy', 'Необязательно', 'Optional'],
    ['Telegram username', 'Имя в Telegram', 'Telegram username'],
    ["Yashash manzili (mahalla, ko'cha)", 'Адрес (махалля, улица)', 'Home address (mahalla, street)'],
    ['Farzandingizni yaxshiroq tanishimiz uchun.', 'Чтобы лучше узнать вашего ребёнка.', 'So we can get to know your child better.'],
    ['Familiya va ism', 'Фамилия и имя', 'Full name'],
    ["Tug'ilgan sana", 'Дата рождения', 'Date of birth'],
    ['Jinsi', 'Пол', 'Gender'],
    ["O'g'il bola", 'Мальчик', 'Boy'], ['Qiz bola', 'Девочка', 'Girl'], ["O'g'il", 'Мальчик', 'Boy'], ['Qiz', 'Девочка', 'Girl'],
    ['Qaysi sinfga', 'В какой класс', 'Which grade'],
    ['Hozirgi maktabi', 'Текущая школа', 'Current school'],
    ['masalan, 12-maktab', 'например, школа №12', 'e.g. School No. 12'],
    ['Ingliz tili darajasi', 'Уровень английского', 'English level'],
    ["Boshlang'ich", 'Начальный', 'Beginner'], ["O'rta", 'Средний', 'Intermediate'], ['Yaxshi', 'Хороший', 'Good'], ['IELTS sertifikati bor', 'Есть сертификат IELTS', 'Has an IELTS certificate'],
    ['Qiziqishlari (bir nechtasini tanlang)', 'Интересы (можно выбрать несколько)', 'Interests (choose any)'],
    ["San'at", 'Искусство', 'Art'],
    ["Rasm yoki PDF yuklang. Hozir yuklash shart emas: hujjatlarni maktabga tashrif chog'ida ham olib kelsangiz bo'ladi.", 'Загрузите фото или PDF. Это не обязательно сейчас: документы можно принести во время визита.', "Upload a photo or PDF. It's optional now: you can also bring the documents when you visit."],
    ['Ota-ona pasporti nusxasi', 'Копия паспорта родителя', "Parent's passport copy"],
    ["Tug'ilganlik guvohnomasi", 'Свидетельство о рождении', 'Birth certificate'],
    ['Maktab tabeli nusxasi', 'Копия табеля', 'Report card copy'],
    ['JPG, PNG yoki PDF · 10 MB gacha', 'JPG, PNG или PDF · до 10 МБ', 'JPG, PNG or PDF · up to 10 MB'],
    ["Hujjatlarni tashrif kuni o'zim olib kelaman", 'Принесу документы в день визита', "I'll bring the documents on the visit day"],
    ['Maktabga tashrif vaqti', 'Время визита в школу', 'School visit time'],
    ["Maktabni ko'rish va qabul bo'limi bilan suhbat uchun qulay kunni tanlang. Yakshanba dam olish kuni.", 'Выберите удобный день, чтобы посмотреть школу и побеседовать с приёмной комиссией. Воскресенье — выходной.', 'Choose a day to see the school and talk with the admissions team. Sunday is a day off.'],
    ['Tashrif kuni', 'День визита', 'Visit day'],
    ['Savol yoki izoh', 'Вопрос или комментарий', 'Question or comment'],
    ['Tekshiring va yuboring', 'Проверьте и отправьте', 'Review and submit'],
    ["Ma'lumotlarni yana bir bor ko'zdan kechiring.", 'Ещё раз проверьте данные.', 'Check your details once more.'],
    ["Kiritilgan ma'lumotlar to'g'ri ekanini tasdiqlayman va maktab ular orqali men bilan bog'lanishiga roziman.", 'Подтверждаю, что данные верны, и согласен, чтобы школа связалась со мной по ним.', 'I confirm the details are correct and agree that the school may contact me using them.'],
    ['← Orqaga', '← Назад', '← Back'],
    ['Davom etish →', 'Далее →', 'Continue →'],
    ['Arizani yuborish', 'Отправить заявку', 'Submit application'],
    ['Tahrirlash', 'Изменить', 'Edit'],
    ['F.I.Sh', 'ФИО', 'Name'], ['Kim', 'Кто', 'Relationship'], ["Qo'shimcha", 'Доп. телефон', 'Second phone'], ['Manzil', 'Адрес', 'Address'],
    ['Ism', 'Имя', 'Name'], ['Sinf', 'Класс', 'Grade'], ['Hozirgi maktab', 'Текущая школа', 'Current school'], ['Qiziqishlar', 'Интересы', 'Interests'],
    ['Yuklangan', 'Загружено', 'Uploaded'], ['Izoh', 'Комментарий', 'Note'], ['Tashrif kuni olib keladi', 'Принесёт в день визита', 'Will bring them on the visit day'],
    ['Kun', 'День', 'Day'], ['Vaqt', 'Время', 'Time'],
    ['Sinfni tanlang', 'Выберите класс', 'Choose a grade'],
    ['Barcha hujjatlarni yuklang yoki "o\'zim olib kelaman" belgisini qo\'ying.', 'Загрузите все документы или отметьте «принесу сам».', 'Upload all documents or tick "I\'ll bring them".'],
    ['Tashrif kuni va vaqtini tanlang.', 'Выберите день и время визита.', 'Choose a visit day and time.'],
    ['Davom etish uchun roziligingizni belgilang.', 'Отметьте согласие, чтобы продолжить.', 'Tick your consent to continue.'],
    ['Fayl 10 MB dan katta', 'Файл больше 10 МБ', 'File is larger than 10 MB'],
    ['Rahmat!', 'Спасибо!', 'Thank you!'],
    ['Ariza tayyor', 'Заявка готова', 'Application ready'],
    ["Bu demo versiya, shuning uchun ariza maktabga avtomatik yuborilmadi. Real saytda u shu zahoti qabul bo'limining Telegram botiga tushadi. Hozircha matnni nusxalab, botga jo'natishingiz mumkin.", 'Это демо-версия, поэтому заявка не отправлена в школу автоматически. На настоящем сайте она сразу попадёт в Telegram-бот приёмной. Пока что скопируйте текст и отправьте его боту.', 'This is a demo, so the application was not sent to the school automatically. On the real site it goes straight to the admissions Telegram bot. For now, copy the text and send it to the bot.'],
    ['Ariza matnini nusxalash', 'Скопировать текст заявки', 'Copy application text'],
    ['Bosh sahifa', 'Главная', 'Home'],
    ['Nusxalandi ✓', 'Скопировано ✓', 'Copied ✓'],
    ["Nusxalab bo'lmadi", 'Не удалось скопировать', "Couldn't copy"],
  ]);

  /* number patterns */
  var P = [
    [/^(\d+)-qavat$/, ['$1-й этаж', 'Floor $1']],
    [/^Xona (\d+)$/, ['Кабинет $1', 'Room $1']],
    [/^(\d+)–(\d+) sinf$/, ['$1–$2 классы', 'Grades $1–$2']],
    [/^(\d+)–(\d+) sinflar$/, ['$1–$2 классы', 'Grades $1–$2']],
    [/^(\d+)–(\d+) yosh$/, ['$1–$2 лет', 'ages $1–$2']],
    [/^(\d+)-sinf$/, ['$1 класс', 'Grade $1']],
    [/^(\d+) \/ (\d+) qadam$/, ['Шаг $1 из $2', 'Step $1 of $2']],
  ];
  var SEP = /( · |: )/;

  var lang = 'uz';
  try { lang = localStorage.getItem('smart-lang') || 'uz'; } catch (e) {}
  if (!/^(uz|ru|en)$/.test(lang)) lang = 'uz';

  function tr1(s) {
    var d = D[s];
    if (d) { var v = d[lang]; return v === undefined ? (lang === 'uz' ? s : s) : v; }
    if (lang === 'uz') return s;
    for (var i = 0; i < P.length; i++) if (P[i][0].test(s)) return s.replace(P[i][0], P[i][1][lang === 'ru' ? 0 : 1]);
    return s;
  }
  function tr(s) {
    if (!s) return s;
    var t = s.trim(); if (!t) return s;
    var out = D[t] ? tr1(t) : (SEP.test(t) ? t.split(SEP).map(function (p) { return SEP.test(p) ? p : tr1(p); }).join('') : tr1(t));
    return s.replace(t, out);
  }

  var orig = new WeakMap(), ATTRS = ['aria-label', 'placeholder', 'title', 'alt'], busy = false;
  function doText(n) {
    var p = n.parentElement; if (!p || p.closest('script,style,[data-noi18n]') || p.closest('.wa') && p.closest('.wa').dataset.src) return;
    var o = orig.get(n); if (o === undefined || (n.nodeValue !== o.t)) { o = { s: n.nodeValue }; }
    var v = tr(o.s); o.t = v; orig.set(n, o); if (n.nodeValue !== v) n.nodeValue = v;
  }
  function doEl(el) {
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var k = 'data-i18n-' + a, cur = el.getAttribute(a), src = el.getAttribute(k), last = el.getAttribute(k + '-v');
      if (src === null || cur !== last) { src = cur; el.setAttribute(k, src); }
      var v = tr(src); el.setAttribute(k + '-v', v); if (cur !== v) el.setAttribute(a, v);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches('script,style')) return;
    doEl(root);
    root.querySelectorAll('*').forEach(doEl);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) doText(n);
    if (root.querySelectorAll) { if (root.matches && root.matches('.wa[data-src]')) doWa(root); root.querySelectorAll('.wa[data-src]').forEach(doWa); }
  }
  /* word-by-word headings: rebuild in the chosen language */
  function doWa(h) {
    var src = h.dataset.src, txt = tr(src);
    if (h.dataset.cur === txt) return; h.dataset.cur = txt;
    var dot = h.classList.contains('fb'), words = txt.trim().split(/\s+/);
    if (dot && /\.$/.test(words[words.length - 1])) words[words.length - 1] = words[words.length - 1].slice(0, -1);
    h.innerHTML = words.map(function (w, i) { return '<span class="w" style="--i:' + i + ';--x:' + ((Math.random() * 160 - 80) | 0) + 'px;--y:' + ((Math.random() * 90 - 45) | 0) + 'px;--r:' + ((Math.random() * 30 - 15) | 0) + 'deg">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ') + (dot ? '<span style="color:var(--orange)">.</span>' : '');
  }

  function apply() {
    busy = true;
    document.documentElement.lang = lang;
    walk(document.body);
    if (document.title) { if (!document.documentElement.dataset.title) document.documentElement.dataset.title = document.title; document.title = tr(document.documentElement.dataset.title); }
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === lang); b.setAttribute('aria-pressed', b.dataset.lang === lang); });
    busy = false;
  }
  function set(l) {
    lang = l; try { localStorage.setItem('smart-lang', l); } catch (e) {}
    apply(); document.dispatchEvent(new CustomEvent('smart:lang', { detail: l }));
  }

  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    ms.forEach(function (m) {
      if (m.type === 'childList') m.addedNodes.forEach(function (n) { walk(n); });
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes' && ATTRS.indexOf(m.attributeName) >= 0) doEl(m.target);
    });
    busy = false;
  });

  function start() {
    apply();
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lang]'); if (b) { e.preventDefault(); set(b.dataset.lang); } });
  }
  window.SmartI18n = { get lang() { return lang; }, set: set, t: tr };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
