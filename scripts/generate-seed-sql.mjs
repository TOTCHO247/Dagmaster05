// Генерирует seed.sql из mock-data для вставки через phpMyAdmin
import { createRequire } from "module";
import { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Читаем скомпилированные данные через require после tsx-преобразования
// Используем прямые данные чтобы не зависеть от tsx

const CATEGORIES = [
  { id: "1", slug: "muz-na-chas", name: "Муж на час", icon: "Wrench", description: "Мелкий ремонт, полки, картины, сборка", priceFrom: 500, masterCount: 24, color: "bg-blue-100 text-blue-700" },
  { id: "2", slug: "elektrik", name: "Электрик", icon: "Zap", description: "Розетки, проводка, щитки, люстры", priceFrom: 500, masterCount: 31, color: "bg-yellow-100 text-yellow-700" },
  { id: "3", slug: "santehnik", name: "Сантехник", icon: "Droplets", description: "Трубы, краны, унитазы, бойлеры", priceFrom: 600, masterCount: 28, color: "bg-cyan-100 text-cyan-700" },
  { id: "4", slug: "sborka-mebeli", name: "Сборка мебели", icon: "Package", description: "Шкафы, кровати, кухни, столы", priceFrom: 800, masterCount: 19, color: "bg-orange-100 text-orange-700" },
  { id: "5", slug: "remont-tehniki", name: "Ремонт техники", icon: "Settings", description: "Холодильники, стиралки, плиты", priceFrom: 700, masterCount: 16, color: "bg-purple-100 text-purple-700" },
  { id: "6", slug: "kondicionery", name: "Кондиционеры", icon: "Wind", description: "Установка, чистка, ремонт кондиционеров", priceFrom: 1000, masterCount: 14, color: "bg-sky-100 text-sky-700" },
  { id: "7", slug: "kamery-domofony", name: "Камеры и домофоны", icon: "Camera", description: "Видеонаблюдение, домофоны, сигнализации", priceFrom: 1500, masterCount: 11, color: "bg-slate-100 text-slate-700" },
  { id: "8", slug: "internet-wifi", name: "Интернет и Wi-Fi", icon: "Wifi", description: "Настройка роутера, разводка кабеля", priceFrom: 500, masterCount: 13, color: "bg-indigo-100 text-indigo-700" },
  { id: "9", slug: "gruzchiki", name: "Грузчики", icon: "Users", description: "Переезды, подъём мебели, разгрузка", priceFrom: 500, masterCount: 22, color: "bg-red-100 text-red-700" },
  { id: "10", slug: "gazel-perevozki", name: "Газель и перевозки", icon: "Truck", description: "Перевозка мебели, грузов по городу", priceFrom: 1000, masterCount: 17, color: "bg-amber-100 text-amber-700" },
  { id: "11", slug: "uborka", name: "Уборка", icon: "Sparkles", description: "Генеральная уборка, мытьё окон", priceFrom: 1500, masterCount: 20, color: "bg-green-100 text-green-700" },
  { id: "12", slug: "okna-dveri", name: "Окна и двери", icon: "DoorOpen", description: "Установка, ремонт, регулировка", priceFrom: 800, masterCount: 12, color: "bg-teal-100 text-teal-700" },
  { id: "13", slug: "svarka", name: "Сварка", icon: "Flame", description: "Сварочные работы, ворота, решётки", priceFrom: 1200, masterCount: 9, color: "bg-rose-100 text-rose-700" },
  { id: "14", slug: "stroitelstvo", name: "Строительные работы", icon: "HardHat", description: "Штукатурка, кладка, демонтаж", priceFrom: 1000, masterCount: 25, color: "bg-stone-100 text-stone-700" },
  { id: "15", slug: "remont-kvartir", name: "Ремонт квартир", icon: "Home", description: "Косметический и капитальный ремонт", priceFrom: 5000, masterCount: 18, color: "bg-violet-100 text-violet-700" },
  { id: "16", slug: "zamki", name: "Мастер по замкам", icon: "Lock", description: "Вскрытие, замена, установка замков", priceFrom: 700, masterCount: 10, color: "bg-gray-100 text-gray-700" },
  { id: "17", slug: "remont-telefonov", name: "Ремонт телефонов", icon: "Smartphone", description: "Экраны, аккумуляторы, разъёмы", priceFrom: 500, masterCount: 15, color: "bg-pink-100 text-pink-700" },
  { id: "18", slug: "bytovaya-tehnika", name: "Бытовая техника", icon: "Tv", description: "Ремонт телевизоров, пылесосов, чайников", priceFrom: 500, masterCount: 14, color: "bg-lime-100 text-lime-700" },
];

const sampleReviews = [
  { id: "r1", authorName: "Зарема М.", rating: 5, text: "Всё сделал быстро и аккуратно. Розетки работают отлично, мусор убрал за собой. Рекомендую!", orderTitle: "Установка розеток" },
  { id: "r2", authorName: "Патимат К.", rating: 5, text: "Очень доволен работой. Кран починили за полчаса, цена была честной. Вежливый мастер.", orderTitle: "Ремонт крана" },
  { id: "r3", authorName: "Муса Г.", rating: 4, text: "Собрал шкаф хорошо, немного задержался, но работой довольны. Буду обращаться ещё.", orderTitle: "Сборка шкафа" },
  { id: "r4", authorName: "Айша Р.", rating: 5, text: "Профессионал своего дела! Установил кондиционер ровно и быстро. Всё объяснил по гарантии.", orderTitle: "Установка кондиционера" },
  { id: "r5", authorName: "Саида Х.", rating: 5, text: "Помог с переездом. Аккуратно, быстро, без повреждений мебели. Спасибо большое!", orderTitle: "Помощь с переездом" },
];

const MASTERS = [
  { id: "1", name: "Ахмед Магомедов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed&backgroundColor=b6e3f4", profession: "Электрик", categories: ["2","1","8"], city: "Дербент", districts: ["Центр","Горка","Авторынок"], rating: 4.9, reviewCount: 47, completedOrders: 183, experience: 8, priceFrom: 500, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"pro",label:"PRO"},{type:"phoneverified",label:"Телефон подтверждён"}], about: "Занимаюсь электромонтажными работами более 8 лет. Делаю всё качественно и аккуратно.", phone: "+7 928 000-01-01", whatsapp: "79280000101", photos: ["https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&q=80","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80"], services: [{name:"Вызов мастера",priceFrom:500},{name:"Установка розетки",priceFrom:700,priceTo:1000},{name:"Установка люстры",priceFrom:1000,priceTo:1500},{name:"Замена проводки (за точку)",priceFrom:1500},{name:"Установка выключателя",priceFrom:500}], reviews: [sampleReviews[0],sampleReviews[1]], plan: "pro", isVerified: true, isPro: true, isAvailableToday: true, viewCount: 412, responseTime: "в течение 30 мин" },
  { id: "2", name: "Магомед Алиев", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Magomed&backgroundColor=c0aede", profession: "Сантехник", categories: ["3"], city: "Дербент", districts: ["Центр","Аул","Рынок"], rating: 4.8, reviewCount: 62, completedOrders: 241, experience: 12, priceFrom: 600, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"topmaster",label:"Топ-мастер"},{type:"docverified",label:"Документы проверены"}], about: "Сантехник с 12-летним опытом. Быстро устраняю любые протечки.", phone: "+7 928 000-02-02", whatsapp: "79280000202", photos: ["https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=400&q=80"], services: [{name:"Вызов мастера",priceFrom:600},{name:"Ремонт крана",priceFrom:800,priceTo:1500},{name:"Замена трубы (за метр)",priceFrom:500},{name:"Установка унитаза",priceFrom:2000},{name:"Прочистка засора",priceFrom:700}], reviews: [sampleReviews[1],sampleReviews[2]], plan: "top", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 589, responseTime: "в течение 15 мин" },
  { id: "3", name: "Руслан Гаджиев", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ruslan&backgroundColor=ffd5dc", profession: "Сборка мебели", categories: ["4","1"], city: "Каспийск", districts: ["Центр","Дружба","Огни"], rating: 4.7, reviewCount: 38, completedOrders: 127, experience: 5, priceFrom: 800, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"available",label:"Свободен сегодня"}], about: "Собираю любую мебель быстро и без лишних вопросов.", phone: "+7 928 000-03-03", whatsapp: "79280000303", photos: ["https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80"], services: [{name:"Сборка шкафа (простой)",priceFrom:1500},{name:"Сборка шкафа-купе",priceFrom:2500},{name:"Сборка кровати",priceFrom:1200},{name:"Сборка кухни",priceFrom:3000},{name:"Сборка тумбы/стола",priceFrom:800}], reviews: [sampleReviews[2],sampleReviews[3]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 267, responseTime: "в течение 1 часа" },
  { id: "4", name: "Ислам Рабаданов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Islam&backgroundColor=d1d4f9", profession: "Мастер по кондиционерам", categories: ["6"], city: "Махачкала", districts: ["Ленинский","Советский","Кировский"], rating: 4.9, reviewCount: 54, completedOrders: 198, experience: 9, priceFrom: 1000, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"pro",label:"PRO"}], about: "Специализируюсь на установке и обслуживании кондиционеров.", phone: "+7 928 000-04-04", whatsapp: "79280000404", photos: ["https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80"], services: [{name:"Установка кондиционера",priceFrom:3000,priceTo:5000},{name:"Чистка кондиционера",priceFrom:1500,priceTo:2500},{name:"Заправка фреоном",priceFrom:2000},{name:"Диагностика",priceFrom:500},{name:"Демонтаж кондиционера",priceFrom:1500}], reviews: [sampleReviews[3],sampleReviews[0]], plan: "pro", isVerified: true, isPro: true, isAvailableToday: false, viewCount: 521, responseTime: "в течение 2 часов" },
  { id: "5", name: "Саид Умаханов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Said&backgroundColor=b6e3f4", profession: "Грузчик / Перевозки", categories: ["9","10"], city: "Дербент", districts: ["Весь город"], rating: 4.6, reviewCount: 29, completedOrders: 89, experience: 4, priceFrom: 500, status: "available", badges: [{type:"available",label:"Свободен сегодня"}], about: "Помогаю с переездами и перевозкой грузов.", phone: "+7 928 000-05-05", whatsapp: "79280000505", photos: [], services: [{name:"Грузчики (за час)",priceFrom:500,unit:"час"},{name:"Газель по городу",priceFrom:1500},{name:"Переезд квартиры",priceFrom:5000},{name:"Подъём мебели (за этаж)",priceFrom:300,unit:"этаж"}], reviews: [sampleReviews[4]], plan: "free", isVerified: false, isPro: false, isAvailableToday: true, viewCount: 142, responseTime: "в течение 1 часа" },
  { id: "6", name: "Мурад Джабраилов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Murad&backgroundColor=ffd5dc", profession: "Мастер по видеонаблюдению", categories: ["7","8"], city: "Дербент", districts: ["Центр","Дачный","Горка"], rating: 4.8, reviewCount: 33, completedOrders: 115, experience: 6, priceFrom: 1500, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"pro",label:"PRO"}], about: "Устанавливаю камеры видеонаблюдения, домофоны, сигнализации.", phone: "+7 928 000-06-06", whatsapp: "79280000606", photos: ["https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=400&q=80"], services: [{name:"Установка одной камеры",priceFrom:2000,priceTo:3500},{name:"Система из 4 камер",priceFrom:7000},{name:"Установка домофона",priceFrom:2500},{name:"Настройка Wi-Fi",priceFrom:700}], reviews: [sampleReviews[0],sampleReviews[3]], plan: "pro", isVerified: true, isPro: true, isAvailableToday: true, viewCount: 348, responseTime: "в течение 30 мин" },
  { id: "7", name: "Арсен Магомедов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arsen&backgroundColor=c0aede", profession: "Электрик / Муж на час", categories: ["2","1"], city: "Избербаш", districts: ["Весь город"], rating: 4.7, reviewCount: 21, completedOrders: 76, experience: 7, priceFrom: 500, status: "busy", badges: [{type:"verified",label:"Проверенный"}], about: "Делаю электромонтажные работы, помогаю с мелким ремонтом по дому.", phone: "+7 928 000-07-07", whatsapp: "79280000707", photos: [], services: [{name:"Вызов мастера",priceFrom:500},{name:"Установка розетки",priceFrom:600},{name:"Повесить полку",priceFrom:400},{name:"Повесить картину",priceFrom:300}], reviews: [sampleReviews[2]], plan: "start", isVerified: true, isPro: false, isAvailableToday: false, viewCount: 198, responseTime: "в течение 2 часов" },
  { id: "8", name: "Тимур Исаев", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Timur&backgroundColor=d1d4f9", profession: "Ремонт квартир", categories: ["15","14"], city: "Махачкала", districts: ["Ленинский","Советский","Кировский","Редукторный"], rating: 4.9, reviewCount: 71, completedOrders: 89, experience: 11, priceFrom: 5000, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"topmaster",label:"Топ-мастер"},{type:"docverified",label:"Документы проверены"}], about: "Бригада делает косметический и капитальный ремонт квартир.", phone: "+7 928 000-08-08", whatsapp: "79280000808", photos: ["https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=400&q=80","https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&q=80"], services: [{name:"Косметический ремонт комнаты",priceFrom:15000},{name:"Капитальный ремонт (за кв.м)",priceFrom:5000,unit:"кв.м"},{name:"Штукатурка стен (за кв.м)",priceFrom:400,unit:"кв.м"},{name:"Укладка плитки (за кв.м)",priceFrom:800,unit:"кв.м"}], reviews: [sampleReviews[0],sampleReviews[3],sampleReviews[1]], plan: "top", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 892, responseTime: "в течение 1 часа" },
  { id: "9", name: "Рамазан Казиев", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ramazan&backgroundColor=b6e3f4", profession: "Уборка квартир", categories: ["11"], city: "Дербент", districts: ["Весь город"], rating: 4.8, reviewCount: 44, completedOrders: 156, experience: 3, priceFrom: 1500, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"available",label:"Свободен сегодня"}], about: "Команда по уборке квартир.", phone: "+7 928 000-09-09", whatsapp: "79280000909", photos: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80"], services: [{name:"Уборка 1-комнатной",priceFrom:2000},{name:"Уборка 2-комнатной",priceFrom:2800},{name:"Уборка 3-комнатной",priceFrom:3500},{name:"Мытьё окон (за шт)",priceFrom:300,unit:"шт"},{name:"Уборка после ремонта",priceFrom:5000}], reviews: [sampleReviews[4],sampleReviews[0]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 304, responseTime: "в течение 30 мин" },
  { id: "10", name: "Али Магомедов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ali&backgroundColor=ffd5dc", profession: "Мастер по замкам", categories: ["16"], city: "Дербент", districts: ["Весь город","Пригород"], rating: 4.9, reviewCount: 28, completedOrders: 94, experience: 15, priceFrom: 700, status: "urgent", badges: [{type:"verified",label:"Проверенный"},{type:"available",label:"Срочный выезд"}], about: "Аварийное вскрытие замков, замена и установка.", phone: "+7 928 000-10-10", whatsapp: "79280001010", photos: [], services: [{name:"Вскрытие замка",priceFrom:1000,priceTo:3000},{name:"Замена замка",priceFrom:700},{name:"Установка замка",priceFrom:1500}], reviews: [sampleReviews[1],sampleReviews[2]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 223, responseTime: "в течение 20 мин" },
  { id: "11", name: "Шамиль Гусейнов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Shamil&backgroundColor=c0aede", profession: "Ремонт телефонов", categories: ["17"], city: "Дербент", districts: ["Центр","Горка"], rating: 4.7, reviewCount: 56, completedOrders: 312, experience: 6, priceFrom: 500, status: "available", badges: [{type:"verified",label:"Проверенный"}], about: "Ремонт смартфонов любых брендов.", phone: "+7 928 000-11-11", whatsapp: "79280001111", photos: [], services: [{name:"Замена экрана iPhone",priceFrom:2500},{name:"Замена экрана Android",priceFrom:1500},{name:"Замена аккумулятора",priceFrom:800},{name:"Замена разъёма зарядки",priceFrom:700},{name:"Диагностика",priceFrom:200}], reviews: [sampleReviews[0],sampleReviews[3]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 445, responseTime: "в течение 30 мин" },
  { id: "12", name: "Нариман Алиев", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Nariman&backgroundColor=d1d4f9", profession: "Сварщик", categories: ["13"], city: "Каспийск", districts: ["Весь город","Дербент"], rating: 4.8, reviewCount: 19, completedOrders: 67, experience: 10, priceFrom: 1200, status: "available", badges: [{type:"verified",label:"Проверенный"}], about: "Выполняю любые сварочные работы.", phone: "+7 928 000-12-12", whatsapp: "79280001212", photos: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80"], services: [{name:"Ворота (за час)",priceFrom:1200,unit:"час"},{name:"Решётка на окно",priceFrom:5000},{name:"Перила (за метр)",priceFrom:2000,unit:"м"},{name:"Забор (за метр)",priceFrom:1500,unit:"м"}], reviews: [sampleReviews[2]], plan: "free", isVerified: true, isPro: false, isAvailableToday: false, viewCount: 178, responseTime: "в течение 3 часов" },
  { id: "13", name: "Загир Омаров", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zagir&backgroundColor=b6e3f4", profession: "Ремонт бытовой техники", categories: ["5","18"], city: "Дагестанские Огни", districts: ["Весь город"], rating: 4.6, reviewCount: 35, completedOrders: 143, experience: 8, priceFrom: 500, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"available",label:"Свободен сегодня"}], about: "Ремонт стиральных машин, холодильников, плит, телевизоров.", phone: "+7 928 000-13-13", whatsapp: "79280001313", photos: [], services: [{name:"Диагностика",priceFrom:300},{name:"Ремонт стиральной машины",priceFrom:1500},{name:"Ремонт холодильника",priceFrom:1500},{name:"Ремонт плиты",priceFrom:800},{name:"Ремонт телевизора",priceFrom:700}], reviews: [sampleReviews[1],sampleReviews[4]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 256, responseTime: "в течение 1 часа" },
  { id: "14", name: "Камиль Исмаилов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kamil&backgroundColor=ffd5dc", profession: "Установка окон и дверей", categories: ["12"], city: "Буйнакск", districts: ["Весь город","Каспийск"], rating: 4.7, reviewCount: 24, completedOrders: 88, experience: 7, priceFrom: 800, status: "available", badges: [{type:"verified",label:"Проверенный"}], about: "Установка пластиковых окон и межкомнатных дверей.", phone: "+7 928 000-14-14", whatsapp: "79280001414", photos: [], services: [{name:"Установка окна",priceFrom:2000},{name:"Регулировка окна",priceFrom:800},{name:"Установка двери",priceFrom:3000},{name:"Замена уплотнителя",priceFrom:500}], reviews: [sampleReviews[3]], plan: "free", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 133, responseTime: "в течение 2 часов" },
  { id: "15", name: "Абдулла Нурмагомедов", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Abdulla&backgroundColor=c0aede", profession: "Интернет / Wi-Fi мастер", categories: ["8","7"], city: "Хасавюрт", districts: ["Весь город"], rating: 4.8, reviewCount: 41, completedOrders: 201, experience: 5, priceFrom: 500, status: "available", badges: [{type:"verified",label:"Проверенный"},{type:"available",label:"Свободен сегодня"}], about: "Настройка интернета, Wi-Fi роутеров, прокладка кабеля.", phone: "+7 928 000-15-15", whatsapp: "79280001515", photos: [], services: [{name:"Настройка роутера",priceFrom:500},{name:"Прокладка кабеля (за метр)",priceFrom:100,unit:"м"},{name:"Установка Wi-Fi репитера",priceFrom:500}], reviews: [sampleReviews[0],sampleReviews[2]], plan: "start", isVerified: true, isPro: false, isAvailableToday: true, viewCount: 312, responseTime: "в течение 45 мин" },
];

const REQUESTS = [
  { id: "req1", title: "Установить люстру в зале", categoryId: "2", categoryName: "Электрик", city: "Дербент", district: "Центр", urgency: "normal", deadline: "сегодня", budget: 1000, budgetMax: 1500, description: "Нужно снять старую люстру и повесить новую (есть в наличии). Розетка уже есть.", status: "open", responseCount: 3, authorName: "Патимат", responses: [{ id: "resp1", masterId: "1", masterName: "Ахмед Магомедов", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed", masterRating: 4.9, price: 1000, arrivalTime: "сегодня после 14:00", comment: "Сделаю быстро, есть все инструменты" }] },
  { id: "req2", title: "Починить кран на кухне — сильно течёт", categoryId: "3", categoryName: "Сантехник", city: "Дербент", district: "Горка", urgency: "urgent", deadline: "сегодня", budget: 1500, description: "Кран на кухне сильно течёт. Нужно срочно починить или заменить.", status: "open", responseCount: 5, authorName: "Зарема" },
  { id: "req3", title: "Собрать шкаф IKEA (PAX)", categoryId: "4", categoryName: "Сборка мебели", city: "Каспийск", urgency: "normal", deadline: "завтра", budget: 2000, description: "Нужно собрать шкаф PAX 3 секции с раздвижными дверями.", status: "open", responseCount: 2, authorName: "Муса" },
  { id: "req4", title: "Нужны 2 грузчика сегодня на 3 часа", categoryId: "9", categoryName: "Грузчики", city: "Дербент", urgency: "urgent", deadline: "сегодня", budget: 3000, description: "Переезд из 2-комнатной квартиры. 3-й этаж, лифта нет.", status: "open", responseCount: 4, authorName: "Арсен" },
  { id: "req5", title: "Установить камеру во дворе частного дома", categoryId: "7", categoryName: "Камеры и домофоны", city: "Дербент", district: "Дачный", urgency: "normal", deadline: "в течение недели", budget: 5000, description: "Нужно установить 2 камеры на улицу + 1 на въезд.", status: "open", responseCount: 1, authorName: "Рамазан" },
  { id: "req6", title: "Не работает розетка в комнате", categoryId: "2", categoryName: "Электрик", city: "Дербент", district: "Центр", urgency: "normal", deadline: "сегодня", description: "Перестала работать розетка. Автомат не выбивает.", status: "open", responseCount: 2, authorName: "Саида" },
  { id: "req7", title: "Чистка кондиционера", categoryId: "6", categoryName: "Кондиционеры", city: "Махачкала", urgency: "normal", deadline: "в течение недели", budget: 2000, description: "Нужна чистка кондиционера Mitsubishi перед летом.", status: "open", responseCount: 3, authorName: "Аминат" },
  { id: "req8", title: "Подключить стиральную машину", categoryId: "3", categoryName: "Сантехник", city: "Каспийск", urgency: "normal", deadline: "завтра", budget: 1500, description: "Нужно подключить новую стиральную машину Samsung.", status: "open", responseCount: 2, authorName: "Хадижат" },
  { id: "req9", title: "Настроить Wi-Fi, плохо ловит в дальней комнате", categoryId: "8", categoryName: "Интернет и Wi-Fi", city: "Дербент", urgency: "normal", deadline: "в течение недели", budget: 1000, description: "Роутер стоит в зале, в дальней комнате почти нет сети.", status: "open", responseCount: 1, authorName: "Билал" },
  { id: "req10", title: "Покрасить металлические ворота", categoryId: "13", categoryName: "Сварка", city: "Дербент", urgency: "normal", deadline: "в течение недели", budget: 3000, description: "Ворота распашные, 3х2 метра. Нужно зачистить и покрасить.", status: "open", responseCount: 0, authorName: "Идрис" },
];

const PROMOTIONS = [
  { id: "promo1", title: "Чистка кондиционера — скидка 20%", masterId: "4", masterName: "Ислам Рабаданов", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Islam", city: "Махачкала", categoryId: "6", categoryName: "Кондиционеры", description: "Профессиональная чистка кондиционера с промывкой.", originalPrice: 2000, discountPrice: 1600, discount: 20, validUntil: "2025-06-30", isUrgent: false },
  { id: "promo2", title: "Сборка любой мебели от 1000 ₽", masterId: "3", masterName: "Руслан Гаджиев", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ruslan", city: "Каспийск", categoryId: "4", categoryName: "Сборка мебели", description: "Любая мебель: шкаф, кровать, тумба, стол, стеллаж.", discountPrice: 1000, validUntil: "2025-07-31", isUrgent: false },
  { id: "promo3", title: "Установка розетки от 700 ₽", masterId: "1", masterName: "Ахмед Магомедов", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed", city: "Дербент", categoryId: "2", categoryName: "Электрик", description: "Установка розетки или выключателя с гарантией.", discountPrice: 700, validUntil: "2025-08-01", isUrgent: false },
  { id: "promo4", title: "Грузчики сегодня от 500 ₽/час", masterId: "5", masterName: "Саид Умаханов", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Said", city: "Дербент", categoryId: "9", categoryName: "Грузчики", description: "Команда из 2 грузчиков. Переезды, подъём мебели.", discountPrice: 500, isUrgent: true, validUntil: "2025-07-01" },
  { id: "promo5", title: "Установка камер под ключ от 5000 ₽", masterId: "6", masterName: "Мурад Джабраилов", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Murad", city: "Дербент", categoryId: "7", categoryName: "Камеры и домофоны", description: "2 камеры + регистратор + настройка. Под ключ, с гарантией.", discountPrice: 5000, validUntil: "2025-07-15", isUrgent: false },
  { id: "promo6", title: "Уборка квартиры — скидка 15%", masterId: "9", masterName: "Рамазан Казиев", masterAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ramazan", city: "Дербент", categoryId: "11", categoryName: "Уборка", description: "Генеральная уборка квартиры.", originalPrice: 2500, discountPrice: 2125, discount: 15, validUntil: "2025-06-30", isUrgent: false },
];

const PRICE_LIST = [
  { id: "p1", service: "Вызов электрика", categoryId: "2", priceFrom: 500 },
  { id: "p2", service: "Установка розетки", categoryId: "2", priceFrom: 700, priceTo: 1200 },
  { id: "p3", service: "Установка люстры", categoryId: "2", priceFrom: 1000, priceTo: 1500 },
  { id: "p4", service: "Замена выключателя", categoryId: "2", priceFrom: 500 },
  { id: "p5", service: "Подключение стиральной машины", categoryId: "3", priceFrom: 1200, priceTo: 2000 },
  { id: "p6", service: "Ремонт крана / смесителя", categoryId: "3", priceFrom: 800, priceTo: 1500 },
  { id: "p7", service: "Устранение засора", categoryId: "3", priceFrom: 700 },
  { id: "p8", service: "Установка унитаза", categoryId: "3", priceFrom: 2000 },
  { id: "p9", service: "Сборка шкафа (простой)", categoryId: "4", priceFrom: 1500, priceTo: 2500 },
  { id: "p10", service: "Сборка кровати", categoryId: "4", priceFrom: 1200, priceTo: 2000 },
  { id: "p11", service: "Сборка кухни", categoryId: "4", priceFrom: 3000 },
  { id: "p12", service: "Чистка кондиционера", categoryId: "6", priceFrom: 1500, priceTo: 2500 },
  { id: "p13", service: "Установка кондиционера", categoryId: "6", priceFrom: 3000, priceTo: 5000 },
  { id: "p14", service: "Грузчики (за час)", categoryId: "9", priceFrom: 500, unit: "час" },
  { id: "p15", service: "Газель по городу", categoryId: "10", priceFrom: 1500 },
  { id: "p16", service: "Установка камеры", categoryId: "7", priceFrom: 2000, priceTo: 4000 },
  { id: "p17", service: "Уборка квартиры", categoryId: "11", priceFrom: 2000, priceTo: 5000 },
  { id: "p18", service: "Вскрытие замка", categoryId: "16", priceFrom: 1000, priceTo: 3000 },
  { id: "p19", service: "Ремонт стиральной машины", categoryId: "5", priceFrom: 1500 },
  { id: "p20", service: "Ремонт смартфона (экран)", categoryId: "17", priceFrom: 1500, priceTo: 4000 },
];

const e = (v) => v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;
const b = (v) => v ? 1 : 0;

let sql = "SET NAMES utf8mb4;\n\n";

// Categories
sql += "INSERT IGNORE INTO `categories` (`id`,`slug`,`name`,`icon`,`description`,`price_from`,`master_count`,`color`) VALUES\n";
sql += CATEGORIES.map(c => `(${e(c.id)},${e(c.slug)},${e(c.name)},${e(c.icon)},${e(c.description)},${c.priceFrom},${c.masterCount},${e(c.color)})`).join(",\n");
sql += ";\n\n";

// Masters
sql += "INSERT IGNORE INTO `masters` (`id`,`name`,`avatar`,`profession`,`city`,`rating`,`review_count`,`completed_orders`,`experience`,`price_from`,`status`,`about`,`phone`,`whatsapp`,`plan`,`is_verified`,`is_pro`,`is_available_today`,`view_count`,`response_time`) VALUES\n";
sql += MASTERS.map(m => `(${e(m.id)},${e(m.name)},${e(m.avatar)},${e(m.profession)},${e(m.city)},${m.rating},${m.reviewCount},${m.completedOrders},${m.experience},${m.priceFrom},${e(m.status)},${e(m.about)},${e(m.phone)},${e(m.whatsapp)},${e(m.plan)},${b(m.isVerified)},${b(m.isPro)},${b(m.isAvailableToday)},${m.viewCount},${e(m.responseTime)})`).join(",\n");
sql += ";\n\n";

// Master categories
sql += "INSERT IGNORE INTO `master_categories` (`master_id`,`category_id`) VALUES\n";
sql += MASTERS.flatMap(m => m.categories.map(cid => `(${e(m.id)},${e(cid)})`)).join(",\n");
sql += ";\n\n";

// Master districts
sql += "INSERT IGNORE INTO `master_districts` (`master_id`,`district`) VALUES\n";
sql += MASTERS.flatMap(m => m.districts.map(d => `(${e(m.id)},${e(d)})`)).join(",\n");
sql += ";\n\n";

// Master badges
sql += "INSERT INTO `master_badges` (`master_id`,`type`,`label`) VALUES\n";
sql += MASTERS.flatMap(m => m.badges.map(b2 => `(${e(m.id)},${e(b2.type)},${e(b2.label)})`)).join(",\n");
sql += ";\n\n";

// Master services
sql += "INSERT INTO `master_services` (`master_id`,`name`,`price_from`,`price_to`,`unit`) VALUES\n";
sql += MASTERS.flatMap(m => m.services.map(s => `(${e(m.id)},${e(s.name)},${s.priceFrom},${s.priceTo ?? "NULL"},${e(s.unit ?? null)})`)).join(",\n");
sql += ";\n\n";

// Master photos
const allPhotos = MASTERS.flatMap(m => m.photos.map(url => `(${e(m.id)},${e(url)})`));
if (allPhotos.length > 0) {
  sql += "INSERT INTO `master_photos` (`master_id`,`url`) VALUES\n";
  sql += allPhotos.join(",\n");
  sql += ";\n\n";
}

// Reviews
const allReviews = MASTERS.flatMap(m => m.reviews.map(r => `(${e(m.id+"_"+r.id)},${e(m.id)},${e(r.authorName)},NULL,${r.rating},${e(r.text)},${e(r.orderTitle)})`));
if (allReviews.length > 0) {
  sql += "INSERT IGNORE INTO `reviews` (`id`,`master_id`,`author_name`,`author_avatar`,`rating`,`text`,`order_title`) VALUES\n";
  sql += allReviews.join(",\n");
  sql += ";\n\n";
}

// Service requests
sql += "INSERT IGNORE INTO `service_requests` (`id`,`title`,`category_id`,`category_name`,`city`,`district`,`urgency`,`deadline`,`budget`,`budget_max`,`description`,`status`,`response_count`,`author_name`) VALUES\n";
sql += REQUESTS.map(r => `(${e(r.id)},${e(r.title)},${e(r.categoryId)},${e(r.categoryName)},${e(r.city)},${e(r.district??null)},${e(r.urgency)},${e(r.deadline)},${r.budget??'NULL'},${r.budgetMax??'NULL'},${e(r.description)},${e(r.status)},${r.responseCount},${e(r.authorName)})`).join(",\n");
sql += ";\n\n";

// Request responses
const allResponses = REQUESTS.flatMap(r => (r.responses||[]).map(resp => `(${e(resp.id)},${e(r.id)},${e(resp.masterId)},${e(resp.masterName)},${e(resp.masterAvatar)},${resp.masterRating},${resp.price},${e(resp.arrivalTime)},${e(resp.comment)})`));
if (allResponses.length > 0) {
  sql += "INSERT IGNORE INTO `request_responses` (`id`,`request_id`,`master_id`,`master_name`,`master_avatar`,`master_rating`,`price`,`arrival_time`,`comment`) VALUES\n";
  sql += allResponses.join(",\n");
  sql += ";\n\n";
}

// Promotions
sql += "INSERT IGNORE INTO `promotions` (`id`,`title`,`master_id`,`master_name`,`master_avatar`,`city`,`category_id`,`category_name`,`description`,`original_price`,`discount_price`,`discount`,`valid_until`,`is_urgent`) VALUES\n";
sql += PROMOTIONS.map(p => `(${e(p.id)},${e(p.title)},${e(p.masterId)},${e(p.masterName)},${e(p.masterAvatar)},${e(p.city)},${e(p.categoryId)},${e(p.categoryName)},${e(p.description)},${p.originalPrice??'NULL'},${p.discountPrice},${p.discount??'NULL'},${e(p.validUntil)},${b(p.isUrgent)})`).join(",\n");
sql += ";\n\n";

// Price items
sql += "INSERT IGNORE INTO `price_items` (`id`,`service`,`category_id`,`price_from`,`price_to`,`unit`) VALUES\n";
sql += PRICE_LIST.map(p => `(${e(p.id)},${e(p.service)},${e(p.categoryId)},${p.priceFrom},${p.priceTo??'NULL'},${e(p.unit??null)})`).join(",\n");
sql += ";\n\n";

writeFileSync(join(__dirname, "../drizzle/seed.sql"), sql, "utf8");
console.log("✅ drizzle/seed.sql создан!");
