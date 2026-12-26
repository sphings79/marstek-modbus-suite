/**
 * Ukrainian catalogue.
 *
 * Only structural text lives here. Everything that names a measurement comes
 * from the entity itself, which Home Assistant has already translated through
 * the integration's own translation files.
 */

export const uk: Record<string, string> = {
  "tab.core": "ОГЛЯД",
  "tab.cells": "КОМІРКИ",
  "tab.packs": "БЛОКИ",
  "tab.solar": "СОНЦЕ",
  "tab.energy": "ЕНЕРГІЯ",
  "tab.system": "СИСТЕМА",

  // ---- control ----
  "tab.control": "КЕРУВАННЯ",
  "update.available": "Встановлено нову версію інтеграції. Ця сторінка все ще використовує стару.",
  "update.reload": "Оновити",
  "control.power": "Поточна потужність",
  "control.power_hint":
    "Ці два параметри задають робочу точку напряму. Будь-що, що регулює батарею ззовні — автоматизація нульового експорту, енергоменеджер — записує в ті самі регістри й перехопить керування за кілька секунд.",
  "control.limits": "Ліміти",
  "control.limits_hint":
    "Після перезавантаження пристрою ці три параметри часто показують 0. Встановлений раніше ліміт продовжує діяти, і його не потрібно записувати повторно.",
  "control.limits_floor":
    "Обидві максимальні потужності починаються від {min} Вт і не можуть бути встановлені на 0; верхня межа, {max} Вт, береться із сутності пристрою (2500 Вт для Venus D та E v3, 1450 Вт для Venus A). Щоб зупинити заряджання або розряджання, переведіть примусовий режим у очікування або встановіть потужність 0.",
  "control.mode": "Режим",
  "control.mode_hint":
    "Не діє, поки пристрій керується через Modbus.",
  "control.polling": "Опитування",
  "control.polling_hint":
    "Повністю зупиняє зчитування даних із цієї батареї та закриває з'єднання (наприклад, для пристрою, вимкненого на зиму). Призупинені сутності або зберігають останнє значення, або стають недоступними — залежно від вашого вибору тут. Після перезапуску Home Assistant попередні показники не відновлюються.",
  "control.backup_hint": "Вмикає та вимикає «backup» розетку.",
  "control.rs485_hint":
    "Має бути увімкнено, перш ніж пристрій почне приймати команди керування по Modbus — із цієї сторінки, з автоматизації чи з інтеграції. Якщо вимкнено, пристрій знову регулює себе сам.",
  "control.overwritten":
    "Щось інше змінило {names} одразу після цієї панелі. Зовнішній контролер записує дані в ті самі регістри.",
  "control.schedules": "Розклади",
  "control.schedules_axis": "час відповідає внутрішньому годиннику пристрою (місцевий час)",
  "control.schedules_hint":
    "Щоб увімкнення розкладу спрацювало, потрібно вказати часове вікно, потужність і хоча б один день. Додатна потужність розряджає, від'ємна заряджає; −1 Вт вмикає режим власного споживання на цей період. Час завершення не входить у вікно, а вікно через опівніч ніколи не запускається — використовуйте два окремих розклади. Увімкнені розклади не повинні перетинатися.",
  "control.err.schedule_window":
    "Розклад {slot}: початок має бути раніше за кінець. Розділіть вікно через опівніч на два розклади.",
  "control.err.schedule_overlap":
    "Розклад {slot} перетинається з розкладом {other} у спільний день. Пристрій виконає лише перший збіг.",
  "control.err.schedule_time":
    "Розклад {slot}: початок і кінець мають формат ГГХХ, де хвилини менші за 60.",
  "control.no_schedules": "Ця батарея не підтримує розклади.",
  "control.window": "Вікно",
  "control.sched_power": "Потужність",
  "control.days": "Дні",
  "control.active": "Увімк.",
  "control.device": "Пристрій",
  "control.reset": "Перезавантажити пристрій",
  "control.reset_confirm": "Дійсно перезавантажити",
  "control.reset_title": "Перезавантажити пристрій?",
  "control.reset_message":
    "Батарея розірве з'єднання та перезавантажиться. Доки вона не повернеться в мережу, показники не оновлюватимуться, а керування буде недоступним. Встановлені раніше ліміти залишаться чинними після запуску.",
  "control.cancel": "Скасувати",

  "control.opt.manual": "Ручний",
  "control.opt.anti_feed": "Нульовий експорт",
  "control.opt.trade_mode": "Продаж",
  "control.opt.ai": "ШІ",
  "control.opt.passive": "Пасивний",
  "control.opt.rs485": "Керування RS485",
  "control.opt.standby": "Очікування",
  "control.opt.charge": "Заряджання",
  "control.opt.discharge": "Розряджання",
  "control.opt.active": "Увімк.",
  "control.opt.paused_unavailable": "Призупинено · сутності недоступні",
  "control.opt.paused_frozen": "Призупинено · сутності заморожені",

  "control.day.monday": "Пн",
  "control.day.tuesday": "Вт",
  "control.day.wednesday": "Ср",
  "control.day.thursday": "Чт",
  "control.day.friday": "Пт",
  "control.day.saturday": "Сб",
  "control.day.sunday": "Нд",

  "status.modbus": "MODBUS",
  "status.modbus_offline": "MODBUS ОФЛАЙН",
  "status.modbus_offline_since": "MODBUS ОФЛАЙН · остання відповідь {time}",
  "status.modbus_paused": "MODBUS ПРИЗУПИНЕНО",
  "status.modbus_paused_hint":
    "Опитування для цієї батареї вимкнено. Дані не зчитуються, а значення нижче — останні зафіксовані показники.",
  "status.modbus_offline_hint":
    "Батарея не відповідає. Усі значення нижче — останні дані, зчитані перед втратою зв'язку.",
  "status.modbus_degraded": "Зв'язок є, але під час останнього опитування вийшов час очікування регістрів.",

  "common.pack": "БЛОК",
  "common.pack_n": "блок {pack}",
  "common.standby": "очікування",
  "common.active_pack": "активний блок {pack}",
  "common.active_pack_hint":
    "Блок, який батарея під'єднала до роботи зараз; інші перебувають у режимі очікування.",
  "common.voltage": "Напруга",
  "common.current": "Струм",
  "common.device": "Пристрій",
  "common.pack_entities_disabled":
    "Деякі показники цього блока відсутні, оскільки їхні сутності вимкнені за замовчуванням для цієї моделі: напруга комірок, температура блоків, регістри захисту та попереджень, стан MOSFET, профіль батареї. Увімкніть потрібні на сторінці пристрою (Налаштування → Пристрої та служби → Marstek Modbus Suite → ця батарея → сутності), і вони з'являться тут після отримання даних.",

  // ---- overview ----
  "core.electrical": "Електрика · зараз",
  "core.reserve": "Резерв · ресурс",
  "core.stored": "Накопичено",
  "core.capacity": "Ємність",
  "core.stored_of_total": "Накопичено / всього",
  "core.usable": "Доступна енергія",
  "core.to_full": "Енергія до повного",
  "core.pv_passthrough": "Транзит PV",
  "core.runtime": "Час роботи",
  "core.to_empty": "До розряду",
  "core.until_full": "До повного",
  "core.until_pct": "До {value} %",
  "core.packs": "Блоки",
  "core.soc_bms": "SOC · BMS",
  "core.soc_usable": "корисна {value} %",
  "core.discharging_to_house": "розряджається",
  "core.charging_from_grid": "заряджається",
  "core.at_rest": "у спокої",
  "core.today_charged": "Заряджено сьогодні",
  "core.today_discharged": "Розряджено сьогодні",
  "core.cell_delta": "Найбільший розбаланс комірок",
  "core.internal_temp": "Температура пристрою",
  "core.mppt_total": "Загалом MPPT",
  "core.in_pack": "у блоці {pack}",
  "core.no_delta": "немає даних по блоках",

  // ---- cells ----
  "cells.highest": "Найвища комірка",
  "cells.lowest": "Найнижча комірка",
  "cells.in_pack": "блок {pack}",
  "cells.stack_spread": "Розкид по стеку",
  "cells.stack_hint": "блоки заряджаються та розряджаються по черзі, тому розкид є нормою",
  "cells.mean_delta": "Середній розбаланс у блоці",
  "cells.worst_pack": "найбільший: блок {pack}, {value} мВ",
  "cells.temp_span": "Розкид темп. комірок у блоці",
  "cells.temp_span_pack": "найбільший: блок {pack}, {range}",
  "cells.packs_online": "Виявлені блоки",
  "cells.cells_total": "{count} комірок",
  "cells.matrix_title": "Діапазон напруг комірок по блоках · спільна шкала",
  "cells.matrix_axis": "смужка = від найнижчої до найвищої комірки · фіксована шкала 3.0 – 3.7 В",
  "cells.matrix_legend":
    "Риска всередині кожної смужки — середня точка блока. Вузька смужка означає збалансований блок, широка — розбаланс усередині нього, а смужка осторонь інших — блок з іншим рівнем заряду. Шкала зафіксована на 3.0 – 3.7 В і розширюється з кроком 0.1 В лише тоді, коли показники блока виходять за її межі.",
  "cells.no_ranges": "Ця батарея не передає напругу окремих комірок по блоках.",
  "cells.protection": "Захист та помилки",
  "cells.protection_all": "Захист · усі {count} блоків",
  "cells.clear": "норма",
  "cells.conducting": "Активний блок",
  "cells.conducting_none": "немає — усі блоки від'єднані",
  "cells.conducting_hint":
    "Пристрій працює з одним блоком за раз і під'єднує його на час роботи: лише MOSFET заряду, лише MOSFET розряду або обидва. Вказаний тут блок зараз працює, це не повідомлення про помилку.",
  "cells.mos_unexpected": "неочікуваний стан MOSFET",
  "cells.mos_off": "обидва MOSFET вимкнені",
  "cells.mos_charge": "лише заряд",
  "cells.mos_discharge": "лише розряд",
  "cells.mos_both": "заряд і розряд",
  "cells.lock_on": "активне",
  "cells.lock_off": "неактивне",
  "cells.cell_voltages": "Напруга комірок",
  "cells.raised": "спрацювало",
  "cells.bms": "BMS",
  "cells.bms_version": "Версія BMS",
  "cells.uniform": "однаково на всіх блоках",

  // ---- packs ----
  "packs.device_reading": "за даними пристрою",
  "packs.mean_soc": "Середнє по блоках",
  "packs.from_n_packs": "із {count} блоків",
  "packs.spread": "Розкид",
  "packs.stored_total": "Накопичена енергія",
  "packs.of_max": "із {value} кВт·год можливих",
  "packs.per_pack": "На блок",
  "packs.nominal": "номінально, ємність ÷ блоки",
  "packs.cycles_mean": "Цикли",
  "packs.cycles_basis": "середнє по блоках",
  "packs.cycles_partial": "передають {have} із {total} блоків",
  "packs.fill_title": "Рівень заряду по блоках",
  "packs.fill_axis": "висота стовпчика = SOC",
  "packs.fill_legend":
    "Пунктирна лінія позначає нижню межу розряду на рівні {floor} %. Енергія кожного блока обчислюється з його SOC та номінальної ємності; сама батарея не передає показник енергії окремо для кожного блока.",
  "packs.fill_legend_backup": "Точкова лінія на рівні {backup} % — це межа, до якої розряджається розетка «backup» під час вимкнення мережі.",
  "packs.fill_legend_nofloor":
    "Енергія кожного блока обчислюється з його SOC та номінальної ємності; сама батарея не передає показник енергії окремо для кожного блока.",
  "packs.none": "Ця батарея не передає рівень заряду по кожному блоку.",
  "packs.table_title": "Детально по кожному блоку",
  "packs.table_legend":
    "Нічого не підсвічується, доки розкид вище не досягне {spread} %; тоді виділяються блоки, що відрізняються від медіанного більше ніж на {points} %. Поки стек працює злагоджено, стовпці та рядки залишаються спокійними. Блок, що показує високий SOC за низької напруги комірок, вартий перевірки: ці два показники суперечать один одному.",
  "packs.conducting": "працює зараз",
  "packs.col_soc": "SOC",
  "packs.col_energy": "кВт·год",
  "packs.col_min": "Мін. комірка",
  "packs.col_max": "Макс. комірка",
  "packs.col_delta": "Дельта",
  "packs.col_voltage": "Напруга",
  "packs.col_current": "Струм",
  "packs.col_cycles": "Цикли",
  "packs.col_mos": "MOSFET",
  "packs.col_env": "Оточення",
  "packs.col_ntc": "NTC 1–4",

  // ---- solar ----
  "solar.active": "АКТИВНО",
  "solar.floating": "БЕЗ НАВАНТАЖЕННЯ",
  "solar.summary": "Усі входи",
  "solar.some_active": "передають потужність",
  "solar.all_idle": "нічого не під'єднано",
  "solar.note_active":
    "Напруга залежить від панелей, а потужність змінюється відповідно до сонця протягом дня.",
  "solar.note_floating":
    "На всіх входах тримається низька напруга без струму — саме так виглядає невикористаний вхід MPPT. Під'єднайте панелі, і напруга зросте до рівня модулів.",
  "solar.diagnostics": "Діагностика",
  "solar.channels_reporting": "Активні входи",
  "solar.none": "Ця батарея не має входів MPPT.",

  // ---- energy ----
  "energy.today": "Сьогодні",
  "energy.month": "Цього місяця",
  "energy.lifetime": "З моменту запуску",
  "energy.charged": "заряджено кВт·год",
  "energy.discharged": "розряджено кВт·год",
  "energy.loss": "Втрати",
  "energy.returned": "Повернуто",
  "energy.rte": "Повний цикл (RTE)",
  "energy.rte_hint":
    "Ефективність повного циклу показує, яка частка енергії, витраченої на заряд батареї, повертається назад. Ефективність перетворення — це миттєві втрати в поточній робочій точці.",
  "energy.efficiency": "Порівняння ефективності",
  "energy.throughput": "Пропущена енергія та знос",
  "energy.gap_hint":
    "Місячний показник на {value} пунктів нижчий за загальний. Ця різниця є не втратами перетворення, а власним споживанням у режимі очікування між циклами: чим менша кількість циклів, тим відчутніший її вплив.",

  // ---- system ----
  "system.no_faults": "Регістри помилок не активовані.",
  "system.faults_raised": "Активовано: {list}",
  "system.grid_wait":
    "Інвертор очікує дозволу на підключення до мережі (біт 0 слова тривоги). Це не помилка; повідомлення зникне, щойно мережу буде прийнято.",
  "system.bms_lock_active":
    "Активне блокування BMS: BMS утримує ключі MOSFET блоків розімкненими після помилки, тому батарея не заряджається і не розряджається.",
  "system.bms_factory_mode":
    "Увімкнено заводський режим BMS: BMS перебуває не у звичайному робочому режимі.",
  "system.device": "Пристрій",
  "system.packs": "Батарейні блоки",
  "system.firmware": "Прошивка",
  "system.connection": "З'єднання",
  "system.faults": "Регістри помилок",
  "system.control": "Керування та ліміти",
  "system.thermal": "Температура та електрика",
  "system.cell_temp_max_all": "Температура комірки, найвища (усі блоки)",
  "system.cell_temp_min_all": "Температура комірки, найнижча (усі блоки)",
  "system.cell_temp_max": "Температура комірки, найвища",
  "system.cell_temp_min": "Температура комірки, найнижча",
  "system.cell_temp_max_bms": "Температура комірки, найвища (BMS)",
  "system.cell_temp_min_bms": "Температура комірки, найнижча (BMS)",
  "system.cell_temp_holder": "Блок {packs}",
  "system.set_charge_power": "Задане значення потужності заряду",
  "system.set_discharge_power": "Задане значення потужності розряду",
  "system.set_power_hint":
    "Поточний запит від контролера (примусовий режим, розклад або зовнішній контролер); це не виміряна потужність.",
  "system.selftest_5": "Чип Ethernet повідомляє іншу версію, ніж очікувалося (безпечно)",
  "system.selftest_5_hint":
    "Самодіагностика порівнює версію чипа Ethernet (CH395) з очікуваною прошивкою: чип повертає 0x4A замість 0x4B. Перевірено на двох Venus D із робочим LAN, це нешкідливо. Справжня помилка SRAM зупинила б контролер; реальні коди помилок — 2 (EEPROM) та 3 (flash).",
  "system.ceiling_used":
    "Панель використовує {value} % як верхню межу заряду, зчитану з цього регістра.",
  "system.ceiling_ignored":
    "Цей регістр показує {value} %, що виходить за межі його діапазону {min}–100, тому пристрій його не використовує. Натомість панель заряджає до 100 %.",

  // ---- maintenance ----
  "maint.title": "Обслуговування · небезпечна зона",
  "maint.warning":
    "Ці команди діють на пристрій напряму. Деякі з них незворотні — скидання до заводських налаштувань видаляє параметри Wi-Fi та хмари. Використовуйте їх лише тоді, коли точно знаєте, що вони роблять.",
  "maint.buttons": "Команди",
  "maint.none":
    "Для цієї батареї не ввімкнено жодної команди. Сутності команд вимкнені за замовчуванням; увімкніть потрібні на сторінці пристрою, і вони з'являться тут.",
  "maint.buttons_hint":
    "Команда з двоетапним підтвердженням спочатку показує попередження інтеграції та надсилається лише після підтвердження у відведений час.",
  "maint.press": "Натиснути",
  "maint.run": "Виконати",
  "maint.pressing": "Надсилання…",
  "maint.confirm": "Надіслати зараз",
  "maint.close": "Закрити",
  "maint.countdown": "Підтвердьте протягом {seconds} с. Поки що нічого не надіслано.",
  "maint.expired":
    "Час на підтвердження вийшов. Нічого не надіслано. Закрийте це вікно та натисніть команду знову, щоб почати спочатку.",
  "maint.admin_required":
    "Для цього потрібен обліковий запис адміністратора. Зверніться до адміністратора Home Assistant.",
  "maint.sent": "{name}: надіслано.",
  "maint.cancelled":
    "{name}: скасовано, нічого не надіслано.",
  "maint.ask_message":
    "Ця команда надсилається з першого натискання, без кроку підтвердження інтеграції. Надіслати її зараз?",

  // ---- settings ----
  "settings.title": "Налаштування",
  "settings.scheme": "Колірна схема",
  "settings.scheme_hint":
    "Кожна схема має власну світлу та темну версію. Зразок зафарбований у кольори відповідної схеми.",
  "settings.scheme_theme": "відповідає вашій темі",
  "settings.appearance": "Зовнішній вигляд",
  "settings.mode": "Світла або темна",
  "settings.mode.auto": "Home Assistant",
  "settings.mode.dark": "Темна",
  "settings.mode.light": "Світла",
  "settings.mode_ha":
    "Ця схема бере кольори з вашої теми Home Assistant, яка вже визначає світлий або темний режим.",
  "settings.digits": "Знаки після коми",
  "settings.digits.normal": "Звичайно",
  "settings.digits.more": "На один більше",
  "settings.spread":
    "Розкид блоків",
  "settings.spread_hint":
    "Коли вважати, що блоки розбалансувалися між собою. Пристрій працює з одним блоком за раз, тому під час звичайної роботи різниця у десять відсотків є нормою — так задумано конструкцією. Таблиця позначає окремі блоки лише тоді, коли сам розкид досягає рівня попередження.",
  "settings.spread_warn":
    "Попередження понад",
  "settings.spread_crit":
    "Критично понад",
  "settings.start_tab": "Вкладка при відкритті",
  "settings.start_tab.last": "Остання використана",
  "settings.start_tab_hint":
    "Якщо фіксована вкладка не підтримується цією батареєю, відкриється вкладка огляду.",
  "settings.tabs": "Вкладки",
  "settings.tabs_hint":
    "Сірий колір означає, що ця батарея не передає дані для відповідної вкладки, тому приховувати її вручну не потрібно.",
  "settings.always": "завжди відображається",
  "settings.unavail.cells": "немає напруги по комірках",
  "settings.unavail.packs": "немає рівня заряду по блоках",
  "settings.unavail.solar": "немає входів PV",
  "settings.unavail.control": "немає регістрів для запису",
  "settings.scale": "Масштаб",
  "settings.width": "Ширина вмісту",
  "settings.width.full": "На всю ширину",
  "settings.screen_hint":
    "Масштаб і ширина прив'язані до цього браузера: для телефона та монітора 4K потрібні різні параметри, тому вони не переносяться між пристроями та не потрапляють в експорт.",
  "settings.storage": "Збережені налаштування",
  "settings.reset": "Скинути до стандартних",
  "settings.transfer": "Імпорт / експорт",
  "settings.transfer_hint":
    "Скопіюйте звідси та вставте в іншому місці. Масштаб і ширина сюди не входять.",
  "settings.transfer_bad": "Це не об'єкт налаштувань.",
  "settings.import": "Застосувати вставлене",
  "settings.export_again": "Показати поточні",
  "settings.storage_hint":
    "Усе, крім масштабу та ширини, зберігається в Home Assistant у вашому профілі, тож панель матиме однаковий вигляд на всіх ваших пристроях. Інші користувачі мають власні налаштування.",
  "settings.offline":
    "Home Assistant не відповів, тому жодні зміни тут не збережуться. Оновіть панель, щоб спробувати знову.",

  // ---- empty states ----
  "empty.no_device": "Батарею Marstek не знайдено",
  "empty.no_device_hint":
    "Ця панель зчитує дані з інтеграції Marstek Modbus Suite. Спочатку додайте батарею там.",

  "common.unavailable": "—",

  // ---- all batteries (compact overview) ----
  "tab.overview": "УСІ БАТАРЕЇ",
  "overview.empty": "Батареї не вибрано. Оберіть батареї для цього подання в меню Налаштування → Батареї.",
  "overview.open": "Відкрити цю батарею",
  "overview.temp_max": "Температура (макс.)",
  "overview.status.ok": "Без помилок",
  "overview.status.warn": "Попередження",
  "overview.status.crit": "Помилка",
  "overview.status.offline": "Офлайн",
  "settings.start_device": "Батарея при відкритті",
  "settings.start_device.last": "Остання використана",
  "settings.start_device_hint": "Яка батарея відкривається під час запуску панелі. Синхронізується між вашими пристроями; «Остання використана» запам'ятовує батарею, вибрану востаннє в цьому браузері.",
  "settings.slots": "Компактний огляд",
  "settings.slot": "Позиція {n}",
  "settings.slot.none": "— порожньо —",
  "settings.slots_hint": "Які батареї та в якому порядку відображаються на вкладці «Усі батареї». Дві розташовуються поруч, три — третя на всю ширину знизу, чотири — сіткою два на два. Залиште всі поля порожніми, щоб показувати всі батареї (до чотирьох).",
  "settings.unavail.overview": "потрібно дві або більше батарей",

  // ---- decoded fault and warning codes (Venus A MPPT stage) ----
  "code.mppt_error.0": "Без помилок",
  "code.mppt_error.1088": "Перенапруга батареї",
  "code.mppt_error.1089": "Перевантаження батареї за струмом",
  "code.mppt_error.1093": "Перегрів чипа MPPT",
  "code.mppt_error.1094": "Перевантаження за струмом PV4",
  "code.mppt_error.1095": "Перевантаження за струмом PV3",
  "code.mppt_error.1096": "Перевантаження за струмом PV2",
  "code.mppt_error.1097": "Перевантаження за струмом PV1",
  "code.mppt_error.1098": "Зворотний струм PV4",
  "code.mppt_error.1099": "Зворотний струм PV3",
  "code.mppt_error.1100": "Зворотний струм PV2",
  "code.mppt_error.1101": "Зворотний струм PV1",
  "code.mppt_error.1105": "Попередження про напругу PE (заземлення)",
  "code.mppt_error.1106": "Перенапруга PE (заземлення)",
  "code.mppt_error.1107": "Перенапруга батареї (апаратне спрацювання)",
  "code.mppt_error.1109": "Перенапруга PV4",
  "code.mppt_error.1110": "Перенапруга PV3",
  "code.mppt_error.1111": "Перенапруга PV2",
  "code.mppt_error.1112": "Перенапруга PV1",
  "code.mppt_error.1123": "Перевантаження за струмом PV4 (апаратне спрацювання)",
  "code.mppt_error.1124": "Перевантаження за струмом PV3 (апаратне спрацювання)",
  "code.mppt_error.1125": "Перевантаження за струмом PV2 (апаратне спрацювання)",
  "code.mppt_error.1126": "Перевантаження за струмом PV1 (апаратне спрацювання)",
  "code.mppt_error.1127": "Радіатор 1 понад 90 °C",
  "code.mppt_error.1128": "Радіатор 2 понад 90 °C",
  "code.mppt_error.1129": "Температура довкілля понад 90 °C",
  "code.mppt_error.1130": "Перевантаження батареї за струмом (апаратне спрацювання)",
  "code.mppt_warning.0": "Без попереджень",
  "code.mppt_warning.1345": "Опорна потужність або напруга MPPT поза діапазоном",
  "code.mppt_warning.1363": "Обмеження потужності, радіатор або температура довкілля понад 73 °C",
  "code.mppt_warning.1364": "Обрив або коротке замикання датчика радіатора 1",
  "code.mppt_warning.1365": "Обрив або коротке замикання датчика радіатора 2",
  "code.mppt_warning.1366": "Обрив або коротке замикання датчика температури довкілля",
  "code.mppt_warning.1367": "Чип MPPT понад 85 °C",
  "code.mppt_warning.1368": "Радіатор 1 понад 73 °C",
  "code.mppt_warning.1369": "Радіатор 2 понад 73 °C",
  "code.mppt_warning.1370": "Температура довкілля понад 73 °C",

  // ---- custom firmware ----
  "customfw.control": "Керування та регулювання",
  "customfw.pv": "PV та надлишок",
  "customfw.battery": "Акумулятор",
  "customfw.calibration": "Калібрувальний заряд",
  "customfw.balancing": "Балансування комірок",
  "customfw.meter": "Лічильник (CT)",
  "customfw.device": "Пристрій",
  "customfw.energy": "Енергія",
  "customfw.codes": "Коди помилок",
  "customfw.yes": "Так",
  "customfw.no": "Ні",
  "customfw.calibration_start": "Почати калібрування",
  "customfw.calibration_stop": "Зупинити калібрування",
  "customfw.limit": "Межа заряду",
  "customfw.since_full": "Від останнього повного заряду",
  "customfw.days": "{count} дн",
  "customfw.cycles": "циклів: {count}",
  "customfw.limit_needs_bms": "Межа заряду потребує BMS 7024 (реліз 703) на всіх паках.",
  "control.no_target": "без цілі",
  "panel.calibrating": "Триває калібрувальний заряд: пристрій не приймає інших змін до його завершення.",
  "customfw.opt.anti_feed": "Нульовий експорт",
  "customfw.opt.manual": "Ручний",
  "customfw.opt.passive": "Пасивний",
  "customfw.opt.ai": "ШІ",
  "customfw.opt.rs485": "Керування RS485",
  "customfw.opt.standby": "Очікування",
  "customfw.opt.charge": "Заряджання",
  "customfw.opt.discharge": "Розряджання",
  "customfw.opt.target_soc": "Цільовий SoC",
  "customfw.opt.idle": "Не запущено",
  "customfw.opt.running": "Виконується",
  "customfw.opt.finished": "Завершено",
  "customfw.opt.stopped": "Зупинено",
  "customfw.opt.pack_timeout": "Перервано: блок заряджався понад 8 год",
  "customfw.opt.no_current": "Перервано: немає струму заряду",
  "customfw.opt.never_full": "Перервано: блок не заряджається повністю",
  "customfw.opt.packs_changed": "Перервано: блоки змінилися або втрачено BMS",
  "customfw.opt.mode_changed": "Перервано: змінено режим або параметр заряду",
  "customfw.opt.device_error": "Перервано: помилка пристрою",
  "customfw.opt.grid_lost": "Перервано: зникла мережа",
  "customfw.opt.balance_hold": "Триває: фаза утримання для балансування",
  "customfw.opt.finished_hold_timeout": "Завершено: пак зупинено через 60 хв",
  "customfw.opt.w800": "800 Вт",
  "customfw.opt.w2200": "2200 Вт",
  "customfw.opt.w2500": "2500 Вт",
  "customfw.opt.off": "Вимк.",
  "customfw.opt.standard": "Стандартний",
  "customfw.opt.house_battery_grid": "Будинок → батарея → мережа",
  "customfw.opt.0": "0",
  "customfw.opt.1": "1",
  "customfw.opt.2": "2",
  "customfw.opt.ready": "Готово",
  "customfw.opt.on": "Увімк.",
};
