import type { Text } from '../i18n/types'

export interface CountryHoliday {
  id: string
  /** ISO 3166 numeric codes as used by world-atlas (strings with leading zeros). */
  isoIds: string[]
  flag: string
  country: Text
  holiday: Text
  date: Text
  about: Text
  /** [longitude, latitude] for the pin. */
  coords: [number, number]
  group: 'direct' | 'harvest'
}

export const COUNTRY_HOLIDAYS: CountryHoliday[] = [
  {
    id: 'usa',
    isoIds: ['840'],
    flag: '🇺🇸',
    country: { en: 'USA', ru: 'США' },
    holiday: { en: 'Thanksgiving Day', ru: 'Thanksgiving Day — День благодарения' },
    date: { en: 'Fourth Thursday of November', ru: 'Четвёртый четверг ноября' },
    about: {
      en: 'The holiday traces its story to the Pilgrims’ harvest feast of 1621: a family dinner, parades and the presidential “pardon” of a turkey.',
      ru: 'Праздник ведёт историю от праздника урожая пилигримов 1621 года: семейный ужин, парады и президентское «помилование» индейки.',
    },
    coords: [-98, 39],
    group: 'direct',
  },
  {
    id: 'canada',
    isoIds: ['124'],
    flag: '🇨🇦',
    country: { en: 'Canada', ru: 'Канада' },
    holiday: { en: 'Thanksgiving / Action de grâce', ru: 'Thanksgiving — День благодарения' },
    date: { en: 'Second Monday of October', ru: 'Второй понедельник октября' },
    about: {
      en: 'Celebrated earlier because of the colder climate and earlier harvest, with a focus on autumn nature and family gatherings. Its roots are often traced to Frobisher’s 1578 service of thanks.',
      ru: 'Отмечается раньше из-за климата и более раннего сбора урожая, с акцентом на осеннюю природу и семейные встречи. Корни часто возводят к благодарственной службе экспедиции Фробишера в 1578 году.',
    },
    coords: [-106, 57],
    group: 'direct',
  },
  {
    id: 'brazil',
    isoIds: ['076'],
    flag: '🇧🇷',
    country: { en: 'Brazil', ru: 'Бразилия' },
    holiday: { en: 'Dia de Ação de Graças', ru: 'Dia de Ação de Graças — День благодарения' },
    date: { en: 'Fourth Thursday of November', ru: 'Четвёртый четверг ноября' },
    about: {
      en: 'Appeared in the 20th century under the influence of the North American tradition, but often has a distinct church-and-prayer character.',
      ru: 'Появился в XX веке под влиянием североамериканской традиции, но часто имеет выраженный церковно-молитвенный оттенок.',
    },
    coords: [-52, -11],
    group: 'direct',
  },
  {
    id: 'kazakhstan',
    isoIds: ['398'],
    flag: '🇰🇿',
    country: { en: 'Kazakhstan', ru: 'Казахстан' },
    holiday: { en: 'Алғыс айту күні — Day of Gratitude', ru: 'Алғыс айту күні — День благодарности' },
    date: { en: 'March 1', ru: '1 марта' },
    about: {
      en: 'A holiday of mutual respect, solidarity and gratitude for peace and support between different peoples and generations.',
      ru: 'Праздник взаимного уважения, солидарности и благодарности за мир и поддержку между разными народами и поколениями.',
    },
    coords: [67, 48],
    group: 'direct',
  },
  {
    id: 'grenada',
    isoIds: ['308'],
    flag: '🇬🇩',
    country: { en: 'Grenada', ru: 'Гренада' },
    holiday: { en: 'Thanksgiving Day', ru: 'Thanksgiving Day — День благодарения' },
    date: { en: 'October 25', ru: '25 октября' },
    about: {
      en: 'Established in memory of the events of 1983 as a day of prayer and gratitude.',
      ru: 'Учреждён в память о событиях 1983 года как день молитвы и признательности.',
    },
    coords: [-61.7, 12.1],
    group: 'direct',
  },
  {
    id: 'liberia',
    isoIds: ['430'],
    flag: '🇱🇷',
    country: { en: 'Liberia', ru: 'Либерия' },
    holiday: { en: 'Thanksgiving Day', ru: 'Thanksgiving Day — День благодарения' },
    date: { en: 'First Thursday of November', ru: 'Первый четверг ноября' },
    about: {
      en: 'Historically linked to settlers from the United States and to traditions of giving thanks for the harvest and well-being.',
      ru: 'Исторически связан с переселенцами и традициями благодарности за урожай и благополучие.',
    },
    coords: [-9.4, 6.4],
    group: 'direct',
  },
  {
    id: 'norfolk',
    isoIds: ['574'],
    flag: '🇳🇫',
    country: { en: 'Norfolk Island', ru: 'Остров Норфолк' },
    holiday: { en: 'Thanksgiving Day', ru: 'Thanksgiving Day — День благодарения' },
    date: { en: 'Last Wednesday of November', ru: 'Последняя среда ноября' },
    about: {
      en: 'A local festival of harvest and community unity, kept by the islanders descended from the Pitcairn settlers; it arrived with American whalers in the 19th century.',
      ru: 'Местный праздник урожая и общинного единства, который хранят потомки переселенцев с Питкэрна; сам обычай пришёл с американскими китобоями в XIX веке.',
    },
    coords: [167.95, -29.03],
    group: 'direct',
  },
  {
    id: 'japan',
    isoIds: ['392'],
    flag: '🇯🇵',
    country: { en: 'Japan', ru: 'Япония' },
    holiday: { en: 'Kinrō Kansha no Hi — Labor Thanksgiving Day', ru: 'День благодарения труду (Кинро канся-но хи)' },
    date: { en: 'November 23', ru: '23 ноября' },
    about: {
      en: 'People thank each other for their work and contribution; it grew out of the ancient rite of offering the first rice harvest.',
      ru: 'Благодарят за труд и вклад друг друга; праздник вырос из древнего обряда подношения первого урожая риса.',
    },
    coords: [138, 36.5],
    group: 'harvest',
  },
  {
    id: 'dach',
    isoIds: ['276', '040', '756'],
    flag: '🇩🇪',
    country: { en: 'Germany, Austria, Switzerland', ru: 'Германия, Австрия, Швейцария' },
    holiday: { en: 'Erntedankfest', ru: 'Эрнтеданкфест (Erntedankfest)' },
    date: { en: 'Early October (often the first Sunday)', ru: 'Начало октября (часто первое воскресенье)' },
    about: {
      en: 'A harvest festival with wreaths of grain and fruit in churches — and plenty of charity.',
      ru: 'Праздник урожая с венками из колосьев и плодов в храмах и благотворительностью.',
    },
    coords: [10.4, 51],
    group: 'harvest',
  },
  {
    id: 'india',
    isoIds: ['356'],
    flag: '🇮🇳',
    country: { en: 'India (Tamil Nadu)', ru: 'Индия (Тамилнад)' },
    holiday: { en: 'Pongal', ru: 'Понгал (Pongal)' },
    date: { en: 'Mid-January (usually 4 days)', ru: 'Середина января (обычно 4 дня)' },
    about: {
      en: 'A harvest festival: people thank nature, the sun and cattle, and cook a sweet dish of fresh rice.',
      ru: 'Праздник урожая: благодарят природу, солнце и скот, варят сладкое блюдо из свежего риса.',
    },
    coords: [78.6, 11.1],
    group: 'harvest',
  },
  {
    id: 'korea',
    isoIds: ['410'],
    flag: '🇰🇷',
    country: { en: 'South Korea', ru: 'Южная Корея' },
    holiday: { en: 'Chuseok', ru: 'Чхусок (Chuseok)' },
    date: { en: '15th day of the 8th lunar month (autumn)', ru: '15-й день 8-го лунного месяца (осень)' },
    about: {
      en: 'Families honor their ancestors, thank them for their roots and the harvest, and gather together.',
      ru: 'Почитают предков, благодарят род за корни и урожай, собираются всей семьёй.',
    },
    coords: [127.8, 36.3],
    group: 'harvest',
  },
  {
    id: 'china',
    isoIds: ['156', '704'],
    flag: '🇨🇳',
    country: { en: 'China, Vietnam and others', ru: 'Китай, Вьетнам и др.' },
    holiday: { en: 'Mid-Autumn Festival (Zhongqiu / Tết Trung Thu)', ru: 'Праздник середины осени (Чжунцюцзе / Тет Чунг Тху)' },
    date: { en: '15th day of the 8th lunar month (autumn)', ru: '15-й день 8-го лунного месяца (осень)' },
    about: {
      en: 'People give thanks for the harvest, family warmth and care, eat mooncakes and walk with lanterns.',
      ru: 'Благодарят за урожай, семейное тепло и заботу, едят лунные пряники и гуляют с фонариками.',
    },
    coords: [104, 33],
    group: 'harvest',
  },
  {
    id: 'leiden',
    isoIds: ['528'],
    flag: '🇳🇱',
    country: { en: 'Netherlands (Leiden)', ru: 'Нидерланды (Лейден)' },
    holiday: { en: 'Leidens Ontzet — the Relief of Leiden', ru: 'Лейденский откуп / Освобождение (Leidens Ontzet)' },
    date: { en: 'October 3', ru: '3 октября' },
    about: {
      en: 'A city festival of rescue and thanks for the lifting of the siege of 1574, with traditional herring and white bread.',
      ru: 'Городской праздник спасения и благодарности за снятие осады 1574 года с традиционной селёдкой и белым хлебом.',
    },
    coords: [4.49, 52.16],
    group: 'harvest',
  },
]

export const INFORMAL_DATES: { date: Text; name: Text; about: Text }[] = [
  {
    date: { en: 'January 11', ru: '11 января' },
    name: { en: 'International Thank You Day', ru: 'Всемирный день «Спасибо»' },
    about: {
      en: 'An informal international initiative about the power of politeness and sincere appreciation in everyday life.',
      ru: 'Неформальная международная инициатива, напоминающая о силе вежливости и искренней признательности в повседневном общении.',
    },
  },
  {
    date: { en: 'September 5', ru: '5 сентября' },
    name: { en: 'International Day of Charity', ru: 'Международный день благотворительности' },
    about: {
      en: 'Proclaimed by the UN. About helping others and thanking those who support people in need.',
      ru: 'Учреждён ООН. Связан с культурой помощи другим и благодарности тем, кто поддерживает нуждающихся.',
    },
  },
  {
    date: { en: 'December 5', ru: '5 декабря' },
    name: { en: 'International Volunteer Day', ru: 'Международный день добровольцев' },
    about: {
      en: 'A day of thanks to those who help people and communities for free.',
      ru: 'Посвящён тем, кто безвозмездно помогает людям и сообществам.',
    },
  },
]
